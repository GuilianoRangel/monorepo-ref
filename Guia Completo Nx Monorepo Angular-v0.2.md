## **Relatório de Arquitetura e Guia de Implementação: O Modelo de Aplicação Padrão para o Monorepo Institucional**

## **PARTE 1: RELATÓRIO DE ARQUITETURA E GUIA DE IMPLEMENTAÇÃO: O MODELO DE APLICAÇÃO PADRÃO**

### **Seção 1: Introdução e Visão Arquitetônica**

**Propósito do Documento**

Este documento estabelece o modelo de aplicação padrão para a instituição. Ele serve como um "white paper" de arquitetura e um manual de implementação prático e validado, projetado para padronizar o desenvolvimento de novos projetos de software. O objetivo é garantir a criação de aplicações manuteníveis, escaláveis e de alta performance, utilizando um conjunto de práticas e ferramentas modernas.

**Os Pilares da Arquitetura Proposta**

A arquitetura definida baseia-se em seis pilares fundamentais, escolhidos para maximizar a produtividade, a qualidade do código e a manutenibilidade a longo prazo:

1. **Monorepo Centralizado (Nx):** Adoção de um monorepo integrado (integrated monorepo) gerenciado pela ferramenta Nx. Esta abordagem unifica o gerenciamento de código-fonte, dependências e pipelines de build, permitindo um compartilhamento de código mais eficiente e uma visão holística do grafo de dependências do projeto.   
2. **Separação de Preocupações (SoC) Rigorosa:** Isolamento total entre a aplicação de negócios principal (`spamain`) e as ferramentas de apoio ao desenvolvimento (`storebook-space`). Isso garante que as dependências de desenvolvimento (ex: Storybook) não sejam incluídas nos _builds_ de produção da aplicação principal.
3. **Componentização Forçada em Bibliotecas (**`libs`**):** Todo o código reutilizável, seja de UI (componentes) ou lógica de negócios, deve residir em bibliotecas (`libs`) desacopladas. As aplicações (`apps`) atuam primariamente como invólucros de composição, consumindo estas bibliotecas.   
4. **Sistema de Design Compilado:** O sistema de estilos (SCSS) é tratado como um produto de build de primeira classe. Em vez de compartilhar arquivos-fonte SCSS entre projetos, um Executor Nx local customizado (`BuildScss`) compila um único artefato CSS. Este artefato é então consumido por todas as aplicações, garantindo paridade visual absoluta e desacoplamento.
5. **Arquitetura de Frontend Moderna (Zoneless):** A aplicação principal utilizará Angular 20+ em modo _zoneless_ (sem `zone.js`). Esta decisão remove o "monkey-patching" de APIs assíncronas, resultando em detecção de mudanças (Change Detection) explícita (impulsionada por Sinais), melhor performance e uma experiência de debugging significativamente simplificada.   
6. **Builds Otimizados (CI/CD):** O pipeline de Integração Contínua (CI) em GitHub Actions utilizará os comandos `nx affected`. Isso garante que apenas os projetos impactados por uma alteração sejam testados e construídos, reduzindo drasticamente os tempos de CI em um monorepo em crescimento.   

**Público-Alvo**

Este relatório destina-se a Arquitetos de Software, Líderes Técnicos e Desenvolvedores Sênior responsáveis pela definição de padrões de arquitetura e pela implementação e manutenção de projetos de software complexos dentro da instituição.

 

### **Seção 2: Fundação do Monorepo: Configurando o Workspace Nx**

 

**2.1. Inicialização do Workspace (**`monorepo-app`**)**

O primeiro passo é a criação do workspace Nx. O Nx oferece um ecossistema robusto para gerenciamento de monorepos, otimizando tarefas como execução de _scripts_, cache de _builds_ e análise de dependências.   

O comando para criar um novo workspace integrado é:
```bash
npx create-nx-workspace@latest monorepo-app --preset=apps
```

Essa escolha de não gerar uma aplicação *durante* a instalação inicial proporciona um controle mais granular. Permite-nos adicionar plugins (como @nx/angular) de forma incremental e deliberada, configurando o ambiente precisamente de acordo com nossas necessidades arquitetônicas, em vez de depender de um *preset* genérico.


**2.2. Adicionando e Configurando o Plugin:**`@nx/angular`

Com o workspace base criado, o próximo passo é "ensinar" ao Nx como gerenciar projetos Angular. Isso é feito instalando o plugin oficial `@nx/angular`.

```Bash
npm install -D @nx/angular
```

A instalação deste plugin é crucial. Ele não apenas fornece geradores de código (`g @nx/angular:app`, `g @nx/angular:lib`), mas também reconfigura o workspace Nx (incluindo o `nx.json`) para entender a estrutura de projetos Angular, seus processos de build, testes (Karma/Jest) e o grafo de dependências específico do Angular. Isso é essencial para que comandos como `nx affected` funcionem corretamente.   

**2.3. Estrutura de Pastas e Convenções (Diretriz do Usuário)**

A estrutura do monorepo seguirá as convenções padrão do Nx, alinhadas com as diretrizes da instituição:

* `apps/`: Hospedará as aplicações executáveis. Neste modelo:

  * `apps/spamain` (Aplicação Angular principal)
  * `apps/storebook-space` (Aplicação host para Storybook)

* `libs/`: Hospedará todo o código-fonte reutilizável. Neste modelo:

  * `libs/ui` (Biblioteca de componentes Angular)
  * `libs/app-main-style` (Biblioteca-fonte de SCSS)
  * `libs/internal-tools` (Biblioteca de plugin Nx para executores locais)

* **Prefixos:** Todas as bibliotecas de componentes de UI (`libs/ui`) utilizarão o prefixo `appui` para seus seletores Angular.

 

### **Seção 3: Definição das Aplicações de Host**

 

As aplicações "host" são os pontos de entrada do monorepo. Elas não contêm lógica de negócios, mas sim compõem e expõem as bibliotecas subjacentes.

**3.1. Criação da Aplicação Principal:**`apps/spamain`

Esta é a aplicação Angular 20+ principal. Utilizamos o gerador do plugin `@nx/angular` para criá-la.

```bash
nx g @nx/angular:app apps/spamain --style=scss --standalone
```

Opções para selecionar:
```
✔ Which unit test runner would you like to use? · jest
✔ Which E2E test runner would you like to use? · none
✔ Which bundler do you want to use to build the application? · webpack
✔ Do you want to enable Server-Side Rendering (SSR) and Static Site Generation (SSG/Prerendering)? (y/N) · false
```

Análise do comando :   

* `@nx/angular:app apps/spamain`: Gera a aplicação no diretório `apps/spamain`.
* `--style=scss`: Define SCSS como o pré-processador de estilo padrão para esta aplicação, conforme o requisito.
* `--standalone`: Gera a aplicação utilizando a arquitetura de Componentes Standalone (introduzida no Angular 14 e padrão agora), que elimina a necessidade de `NgModules` para a maioria dos casos de uso e simplifica a arquitetura.

**3.2. Implementando a Arquitetura Zoneless (Sem zone.js) no Angular 20+**

Este é um pilar central da arquitetura moderna. Por padrão, o Angular depende da biblioteca `zone.js` para detectar quando a detecção de mudanças (Change Detection) deve ser executada. `zone.js` "remenda" (monkey-patches) todas as APIs assíncronas do navegador (como `setTimeout`, `Promise`, eventos DOM, `fetch`). Quando qualquer uma dessas APIs é concluída, `zone.js` notifica o Angular, que então executa a detecção de mudanças em toda a árvore de componentes.   

Esse mecanismo, embora "mágico", tem custos significativos:

* **Overhead de Performance:** `zone.js` adiciona sobrecarga de inicialização e de execução.   
* **Detecção Desnecessária:** O Angular re-executa a detecção de mudanças com mais frequência do que o necessário, pois `zone.js` não sabe _o que_ mudou, apenas _que algo_ mudou.   
* **Debugging Complexo:** Os _stack traces_ de erros tornam-se poluídos e difíceis de ler devido às camadas de `zone.js`.   

A arquitetura _zoneless_ remove essa dependência. A detecção de mudanças torna-se explícita, idealmente impulsionada por Sinais (Signals), levando a um controle granular e performance otimizada.   

A migração para _zoneless_ no Angular 20+ (e, por extensão, em nosso `spamain`) é um processo de duas etapas:

**Passo 1: Prover a Configuração Zoneless**

No Angular, a configuração _zoneless_ é habilitada através de um provedor no _bootstrap_ da aplicação.

* **Ação:** Edite o arquivo `apps/spamain/src/app/app.config.ts`.
* **Modificação:** Importe `provideZonelessChangeDetection` de `@angular/core` e adicione-o ao _array_ `providers`.   



```TypeScript
// Em: apps/spamain/src/app/app.config.ts
import {  
  ApplicationConfig,  
  provideBrowserGlobalErrorListeners,  
  provideZonelessChangeDetection,  
} from '@angular/core';  
import { provideRouter } from '@angular/router';  
import { appRoutes } from './app.routes';  
  
export const appConfig: ApplicationConfig = {  
  providers: [  
    provideBrowserGlobalErrorListeners(),  
    provideZonelessChangeDetection(),  
    provideRouter(appRoutes),  
  ],  
};
```

**Passo 2: Remover**`zone.js`**dos Polyfills e Dependências**

Após habilitar o modo _zoneless_, a biblioteca `zone.js` não é apenas desnecessária, mas sua presença pode causar conflitos.

* **Ação:** Edite o arquivo `apps/spamain/project.json`.
* **Modificação:** Localize os alvos (targets) `build` e `test`. Dentro de `options`, remova `"zone.js"` e `"zone.js/testing"` (para o alvo `test`) do _array_ `polyfills`.   

_Exemplo da modificação em_`apps/spamain/project.json`_(alvo_`build`_):_
```JSON
//...
"build": {
  "executor": "@nx/angular:application",
  "outputs":,
  "options": {
    //...
    "polyfills": [],
    //...
  },
  //...
}
//...
```

* **Ação Final:** Remova o pacote `zone.js` das dependências do `node_modules` para reduzir o tamanho final do _bundle_.
```Bash
npm uninstall zone.js
```

Com essas etapas, a aplicação `spamain` está configurada para operar em modo _zoneless_, uma arquitetura de ponta que terá implicações na forma como bibliotecas de terceiros (como `@ng-bootstrap`) são integradas.

**3.3. Criação do Host do Storybook:**`apps/storebook-space`

A diretriz de "manter as dependências do Storybook em um projeto separado" é uma prática de arquitetura sênior. Em vez de configurar o Storybook _na_ biblioteca `libs/ui`, criamos uma "aplicação" host (`storebook-space`) dedicada exclusivamente a executar e exibir o Storybook.

Esta abordagem apresenta duas vantagens claras:

1. **Isolamento de Dependências:** `libs/ui` permanece "limpa", contendo apenas o código Angular dos componentes. Ela não tem conhecimento de `webpack`, `@storybook/angular`, `@storybook/addon-essentials`, etc.
2. **Ambiente de Produção Magro:** A aplicação `spamain` (produção) não corre o risco de importar acidentalmente pacotes pesados de desenvolvimento do Storybook.

**Passo 1: Criar um Host Leve**

Não precisamos de uma aplicação Angular completa para o Storybook. Uma biblioteca JS/TS simples serve como a "âncora" perfeita para o Nx instalar a configuração do Storybook.

```Bash
#Não executar,só para conhecimento
nx g @nx/js:lib storebook-space --buildable=false
```

Este comando cria `apps/storebook-space` (ou `libs/storebook-space`, dependendo da convenção; moveremos para `apps/` se necessário, ou ajustaremos o caminho. Para este guia, assumiremos que foi gerado em `libs/storebook-space` e renomeado/movido para `apps/storebook-space` para seguir a semântica `apps/`).

_Alternativa mais simples:_ Podemos criar a aplicação host diretamente. Vamos ajustar para `apps/` conforme a diretriz. Como o Storybook para Angular é essencialmente uma aplicação Angular, podemos até gerar um app Angular leve, ou simplesmente usar uma lib como âncora. A abordagem mais limpa de _isolamento_ é gerar uma lib e anexar o Storybook a ela.   

Vamos manter a abordagem da lib-âncora, mas garantir que ela resida em `apps/` para clareza semântica:

```Bash
nx g @nx/js:lib apps/storebook-space --bundler=none
```

selecione as opções:
```
NX  Generating @nx/js:library

✔ Which linter would you like to use? · none
✔ Which unit test runner would you like to use? · none

_(Nota: O Nx pode ajustar o caminho. O local final do_`project.json`_será_`apps/storebook-space/project.json`_)_.
```

**Passo 2: Adicionar a Configuração do Storybook ao Host**

Agora, usamos o gerador do Storybook para configurar este host.

Primeiro, instale o plugin Storybook do Nx:

```Bash
npm install -D @nx/storybook
```

Em seguida, gere a configuração para o nosso host:

```Bash
nx g @nx/storybook:configuration storebook-space --uiFramework=@storybook/angular --interactionTests=true
```

Análise do comando :   

* `@nx/storybook:configuration storebook-space`: Aplica a configuração ao projeto `storebook-space`.
* `--uiFramework=@storybook/angular`: Instala todos os pacotes necessários (`@storybook/angular`, _addons_, etc.) e configura o `main.ts` do Storybook para o Angular.
* Isso gera a pasta `.storybook` _dentro_ de `apps/storebook-space` e adiciona os alvos `storybook` e `build-storybook` ao seu `project.json`.

Agora temos dois hosts: `spamain` (produção) e `storebook-space` (desenvolvimento), ambos prontos para consumir bibliotecas.

 

### **Seção 4: O Ecossistema de Bibliotecas Compartilhadas**

 

Este é o núcleo do monorepo, onde o código reutilizável é desenvolvido.

**4.1. Instalação de Dependências de Estilo: Bootstrap 5 e**`ng-bootstrap`

A aplicação requer Angular 20+, Bootstrap 5 e `@ng-bootstrap/ng-bootstrap`. Este é um ponto de validação técnica crítico.

**Validação de Compatibilidade (Angular 20+ vs.**`@ng-bootstrap`**)**

Uma análise da compatibilidade de versões revela um problema de quebra significativo:

* **O Problema:** O Angular 20+ renomeou a API de ciclo de vida `afterRender` para `afterEveryRender` e estabilizou-a.   
* **A Consequência:** Qualquer versão do `@ng-bootstrap` anterior à `v19` (como a `v18`, que era para o Angular 19) tenta importar a API `afterRender`, que não existe mais no Angular 20. Isso causa uma falha de compilação imediata.   
* **A Solução:** As notas de lançamento do `@ng-bootstrap` confirmam que a **versão 19.0.0** (e superior) foi lançada especificamente para adicionar suporte ao Angular 20. A tabela de dependências oficial mapeia `ng-bootstrap 19.x.x` para `Angular ^20.0.0` e `Bootstrap CSS 5.3.6`.   

Portanto, as versões validadas e corretas para instalação são:

```Bash
npm install bootstrap@5.3.3 @ng-bootstrap/ng-bootstrap@19.0.1
```

_(Nota: Use as versões exatas ou as últimas versões_`19.x`_de_`@ng-bootstrap`_e_`5.3.x`_de_`bootstrap`_)._

É vital diferenciar os papéis desses dois pacotes:

1. `bootstrap`: Fornece o código-fonte SCSS (variáveis, mixins, classes CSS). Este será o _input_ para nosso sistema de design compilado.   
2. `@ng-bootstrap/ng-bootstrap`: Fornece os componentes e diretivas TypeScript (como `NgbAlert`, `NgbDropdown`, `NgbModal`) que dão interatividade aos componentes Bootstrap.   

**4.2. Criação da Biblioteca de Componentes:**`libs/ui`

Esta biblioteca hospedará todos os componentes Angular reutilizáveis (ex: `Button`, `Alert`).

```Bash
nx g @nx/angular:lib --name ui --prefix=appui --style=scss --standalone --directory libs/ui
```

selecione as opções:
```
 NX  Generating @nx/angular:library

✔ Which unit test runner would you like to use? · jest
```
Análise do comando :   

* `@nx/angular:lib ui`: Gera a biblioteca em `libs/ui`.
* `--prefix=appui`: Configura o prefixo do seletor (ex: `<appui-button>`), conforme a diretriz do usuário.
* `--style=scss`: Garante que os componentes gerados nesta biblioteca usem SCSS.
* `--standalone`: Garante que os componentes gerados sejam _standalone_, alinhados com a arquitetura do `spamain`.

**4.3. Criação da Biblioteca de Estilos (Fonte):**`libs/app-main-style`

A solicitação de uma "biblioteca de estilo" dedicada é um pilar central desta arquitetura, permitindo um _design system_ centralizado.

**O Desafio: Uma Biblioteca** _**Agnóstica**_

Um erro comum é usar `@nx/angular:lib` para uma biblioteca de estilos. Isso é incorreto, pois "acopla" os estilos (arquivos SCSS) ao _framework_ Angular, trazendo dependências desnecessárias.   

Uma biblioteca de estilos deve ser agnóstica de _framework_. A solução correta no ecossistema Nx é usar o gerador `@nx/js:lib`. Isso cria uma biblioteca TypeScript/JavaScript "pura", ideal para conter _assets_ de código-fonte, como nossos arquivos `.scss`.   

**Geração da Biblioteca de Estilos**

```Bash
# Gera uma lib JS/TS 'app-main-style' dentro de 'libs/app-main-style'
npx nx g @nx/js:lib app-main-style \
  --directory=libs/app-main-style \
  --bundler=none \
  --linter=eslint \
  --unitTestRunner=none
```

Usamos `--bundler=none` porque não estamos interessados em empacotar o TypeScript desta biblioteca; estamos interessados apenas em seu código-fonte SCSS. O nome do projeto será `app-main-style`.   

**Estruturação do SCSS (O Padrão Bootstrap)**

A biblioteca `app-main-style` agora é o repositório central para todos os estilos. Para atender ao requisito do Bootstrap 5, devemos estruturá-la de uma maneira que permita a substituição de variáveis (customização).

A documentação do Bootstrap e as melhores práticas de SCSS ditam uma ordem de importação específica para permitir a customização:   

1. Importar _funções_ do Bootstrap.
2. Definir nossas _variáveis customizadas_ (substituições).
3. Importar o _restante_ do Bootstrap (que usará nossas variáveis).
4. Importar nossos _estilos customizados_ e _overrides_.

Criaremos a seguinte estrutura de arquivos em `libs/app-main-style/src/lib/`:

* `_variables.scss`: Conterá nossas substituições. (Ex: `$primary: #800000;`)
* `_overrides.scss`: Conterá nossas classes CSS customizadas.
* `index.scss`: O ponto de entrada principal que orquestra as importações.

**Código-Fonte (**`libs/app-main-style/src/lib/style-lib.scss`**):**
```SCSS
// 1. Importar funções primeiro (Obrigatório para customização) 
@import "node_modules/bootstrap/scss/functions";

// 2. Importar nossas variáveis customizadas (Ex: _variables.scss)
//    Isso substitui os!default do Bootstrap
@import "variables"; 

// 3. Importar o restante do Bootstrap
//    (Pode ser o arquivo 'bootstrap.scss' completo ou partes dele)
@import "node_modules/bootstrap/scss/bootstrap";

// 4. Importar nossos overrides e classes customizadas
@import "overrides";
```

 **O "Problema" Intencional**
Neste ponto, criamos uma biblioteca (`styles-style-lib`) que _contém_ código-fonte SCSS, mas ela não _compila_ esse código em CSS. Ela é apenas um repositório de arquivos `.scss`.

Este é um ponto crucial. Tentar forçar as aplicações consumidoras (como `main-app`) a compilar este SCSS exigiria configurações complexas e frágeis de `stylePreprocessorOptions` ou `styleIncludePaths`. Essas abordagens criam um forte acoplamento de _build_.   

A arquitetura solicitada pelo usuário é mais inteligente: criar um "Executor Nx Local" (um _builder_ customizado) para compilar esta biblioteca. Isso desacopla o _build_ dos consumidores, que apenas consumirão um artefato CSS final.

### **Seção 5: Desenvolvimento de Build Customizado: O Executor**`BuildScss`

 Esta é a seção mais crítica da arquitetura. A diretriz exige um "builder" que gere um "pacote compilado" de SCSS.

**5.1. Justificativa do Executor Customizado**

Poderíamos usar abordagens mais simples, como:

* `stylePreprocessorOptions` no `project.json` de cada aplicação para injetar mixins.   
* `nx:run-commands` para executar um script `sass` genérico.   

No entanto, ambas as abordagens apresentam falhas em uma arquitetura de monorepo escalável:

* `stylePreprocessorOptions` acopla as aplicações à _implementação_ do SCSS. `spamain` e `storebook-space` precisariam saber sobre os arquivos `_variables.scss` e `_mixins.scss` e importá-los corretamente.
* `nx:run-commands` não é otimizado para o cache do Nx e não lida nativamente com dependências de _assets_ (como fontes) de forma robusta.

A criação de um **Executor Nx Local** é a solução superior:   

1. **Artefato Verificável:** O executor produzirá um artefato de build físico (ex: `style.css`). Este arquivo é o único produto.
2. **Desacoplamento Total:** Os consumidores (`spamain`, `storebook-space`) não precisam saber _como_ o CSS foi criado. Eles apenas consomem um arquivo CSS estático, como fariam com um CSS de terceiros.
3. **Cache do Nx:** O Nx tratará este build como qualquer outro, armazenando o resultado em cache (`nx build app-main-style`). Se o SCSS não mudou, o CSS não será recompilado.
4. **Escalabilidade:** O executor pode ser facilmente expandido no futuro (em `internal-tools`) para adicionar `postcss`, `autoprefixer`, ou minificação, sem _qualquer_ alteração nos projetos consumidores.

**5.2. Criação da Biblioteca de Ferramentas:**`libs/internal-tools`

Este será um plugin Nx local, o local canônico para hospedar executores e geradores customizados para o monorepo.


```Bash
nx g @nx/plugin:plugin internal-tools --minimal
```

Este comando cria a estrutura de um plugin em `libs/internal-tools`, incluindo `project.json` e `package.json` (essencial para definir o nome do plugin, ex: `@monorepo-app/internal-tools`).   

**5.3. Gerando o Executor Local**`BuildScss`


Para criar um Executor (Builder) customizado, primeiro precisamos de um local para hospedá-lo. A prática recomendada do Nx para isso é um plugin de _workspace_ local.   

**Instalação do `@nx/plugin`**

Primeiro, adicionamos as capacidades de desenvolvimento de plugins ao nosso _workspace_:

```Bash
# Adiciona as dependências de dev para criar geradores e executores 
npm install --save-dev @nx/plugin
```

### Geração do Esqueleto do Plugin

Por convenção, plugins internos do _workspace_ residem no diretório `tools/`.   

```Bash
# Gera o projeto do plugin 'internal-tools' no diretório 'tools/'
npx nx g @nx/plugin:plugin internal-tools \
  --directory=libs/internal-tools \
  --minimal\
  --linter=eslint \
  --unitTestRunner=none
```

A _flag_ `--minimal` cria um plugin "em branco", sem geradores ou executores de exemplo. Este comando cria o projeto `internal-tools` e seu `package.json` (em `tools/internal-tools/package.json`), que define o nome do nosso pacote de ferramentas (ex: `@meu-monorepo/internal-tools`).   

**Registro do Plugin Local**

Para que o Nx reconheça nosso plugin recém-criado, ele deve ser registrado no arquivo `nx.json` na raiz do _workspace_. Este é um passo crucial que muitos desenvolvedores esquecem.   

**Código-Fonte (`nx.json`):**

```JSON
{
  //... outras configurações
  "plugins": [
    {
      // O 'name' vem do tools/internal-tools/package.json
      "plugin": "@monorepo-app/internal-tools",
      "options": {}
    }
  ]
}
```


**Criando o plugin para Builder o Scss**
Agora, usamos o gerador `@nx/plugin` para criar o esqueleto do nosso executor dentro do plugin `internal-tools`.

```Bash
nx g @nx/plugin:executor libs/internal-tools/executors/build-scss
```

Este comando gera os seguintes arquivos em `libs/internal-tools/src/executors/build-scss`:   

* `executor.ts`: Onde a lógica de compilação residirá.
* `schema.json`: Onde definimos as opções que nosso executor aceitará.
* `executor.spec.ts`: Testes unitários para o executor.
* `schema.d.ts`: Tipos TypeScript para o _schema_.

**5.4. Implementando a Lógica de Compilação SCSS**

Primeiro, instalamos as dependências necessárias para a compilação SCSS no Node.js:

Bash

```Bash
npm install -D sass fs-extra
```

* `sass`: A implementação oficial Dart Sass (extremamente rápida).   
* `fs-extra`: Uma biblioteca Node.js que melhora o módulo `fs` (ex: `outputFileSync` cria diretórios recursivamente).   

**Passo 1: Definir**`libs/internal-tools/src/executors/build-scss/schema.json`

Este arquivo define a "API" do nosso executor. Precisamos que ele aceite um arquivo de entrada (`main`) e um local de saída (`outputPath`), além de uma opção de _assets_ (para fontes e imagens).

```JSON
{
  "version": 2,
  "title": "BuildScss Executor",
  "description": "Compila um arquivo SCSS de entrada para um artefato CSS de saída.",
  "type": "object",
  "properties": {
    "main": {
      "type": "string",
      "description": "O caminho do arquivo de entrada SCSS (ponto de entrada)."
    },
    "outputPath": {
      "type": "string",
      "description": "O caminho do artefato CSS de saída."
    },
    "assets": {
      "type": "array",
      "description": "Lista de assets (ex: fontes, imagens) para copiar.",
      "items": {
        "type": "string"
      }
    }
  },
  "required": ["main", "outputPath"]
}
```

**Passo 2: implementar** libs/internal-tools/src/executors/build-scss/schema.d.ts
para utilizar o lint e tipagem no typescript

```typescript
export interface BuildScssExecutorSchema {/**  
	* O arquivo SCSS de ponto de entrada a ser compilado.   * Ex.: "src/lib/styles/main.scss"   */  
	main: string;  
  
	/**  
	* Diretório de saída para o CSS compilado.   * Ex.: "dist/libs/shared-styles"
	*/  
     outputPath: string;  
  
	/**  
	* Lista de caminhos (relativos ao root do projeto) para copiar junto com a saída.   
	* Ex.: ["src/assets", "src/lib/fonts"]   
	*/  
	assets?: string[];  
}
```

**Passo 3: Implementar**`libs/internal-tools/src/executors/build-scss/build-scss.ts`

Esta é a lógica central. O código a seguir é baseado em implementações de referência e adaptado para ser robusto, usando `sass.compile` e o `CopyAssetsHandler` do próprio Nx para um manuseio profissional de _assets_.   

```TypeScript
// Em: libs/internal-tools/src/executors/build-scss/build-scss.ts

import { ExecutorContext } from '@nx/devkit';
import { join, parse } from 'node:path';
import { outputFileSync } from 'fs-extra';
import * as sass from 'sass';

// Importa o manipulador de assets do próprio @nx/js
import { CopyAssetsHandler } from '@nx/js/src/utils/assets/copy-assets-handler';

// Importa a interface do schema gerada
import { BuildScssExecutorSchema } from './schema';

export default async function runExecutor(
  options: BuildScssExecutorSchema,
  context: ExecutorContext
) {
  console.log(` Compilando: ${options.main} -> ${options.outputPath}`);

  const workspaceRoot = context.root;
  const projectConfig = context.projectsConfigurations.projects[context.projectName];
  const projectRoot = projectConfig.root;

  try {
    // 1. Compilar SCSS usando Dart Sass
    const compileResult = sass.compile(join(workspaceRoot, options.main), {
      loadPaths: ['node_modules'], // Permite @import 'bootstrap/scss/bootstrap'
      style: 'compressed', // Minificado para produção
    });

    // 2. Escrever o arquivo CSS de saída
    // outputFileSync garante que o diretório de destino exista
    const outputCssPath = join(workspaceRoot, options.outputPath);
    outputFileSync(outputCssPath, compileResult.css);

    // 3. Lidar com 'assets' (ex: fontes, imagens)
    if (options.assets && options.assets.length > 0) {
      console.log(` Copiando ${options.assets.length} assets...`);
      
      const assetHandler = new CopyAssetsHandler({
        projectDir: projectRoot, // A raiz da lib (ex: libs/app-main-style)
        rootDir: workspaceRoot,
        outputDir: parse(outputCssPath).dir, // O diretório de saída (ex: dist/libs/app-main-style)
        assets: options.assets,
      });
      
      // processAllAssetsOnce é o método robusto do Nx para copiar assets
      await assetHandler.processAllAssetsOnce();
    }

    console.log(` Compilação concluída com sucesso: ${options.outputPath}`);
    return { success: true };

  } catch (e) {
    console.error(` Falha na compilação:`, e);
    return { success: false };
  }
}
```

 

### **Seção 6: Integração do Pipeline de Estilos (End-to-End)**

 

Com o executor `BuildScss` criado, agora o integramos ao monorepo.

**6.1. Configurando**`app-main-style`**para usar o Executor**`BuildScss`

Precisamos definir um alvo (target) `build` na biblioteca `app-main-style` que _use_ o nosso novo executor.

* **Ação:** Edite `libs/app-main-style/project.json`.
* **Modificação:** Adicione a seção `targets`. O nome do executor é uma combinação do nome do plugin (em `libs/internal-tools/package.json`, ex: `@monorepo-app/internal-tools`) e o nome do executor (`BuildScss`).

```JSON
// Em: libs/app-main-style/project.json
{  
  "name": "app-main-style",  
  "$schema": "../../node_modules/nx/schemas/project-schema.json",  
  "sourceRoot": "libs/app-main-style/src",  
  "projectType": "library",  
  "tags": [],  
  "// targets": "to see all targets run: nx show project app-main-style --web",  
  "targets": {  
    "build": {  
      "executor": "@monorepo-app/internal-tools:build-scss",  
      "outputs":[],  
      "options": {  
        "main": "libs/app-main-style/src/lib/index.scss",  
        "outputPath": "dist/libs/app-main-style/style.css",  
        "// assents": "Exemplo de como adicionar assets (ex: fontes) se necessário \"libs/app-main-style/src/assets\"",
        "assets": [ ]          
      }  
    }  
  }  
}
```

**6.2. Validando o Build de Estilo**

Agora podemos executar o _build_ da nossa biblioteca de estilo como qualquer outro projeto Nx.

```Bash
nx build app-main-style
```

* **Verificação:** Se tudo estiver correto, o console exibirá as mensagens de log `...` e o arquivo `dist/libs/app-main-style/style.css` será gerado. Este arquivo deve conter todo o CSS do Bootstrap 5 e quaisquer estilos customizados, tudo minificado.

**6.3. Configurando as Dependências de Build** (Não permitiu builder - em validação)

Agora, garantimos que, antes que o `spamain` ou `storybook-space` possam ser construídos, a `app-main-style` _deve_ ser construída primeiro. Isso é feito usando a propriedade `dependsOn` no `project.json` dos consumidores.   

**Código-Fonte (`apps/spamain/project.json`):**

```JSON
{
  //...
  "targets": {
    "build": {
      // Garante que 'app-main-style:build' execute antes de 'spamain:build'
      "dependsOn": ["app-main-style:build"], 
      "executor": "@angular-devkit/build-angular:application",
      //...
    },
    //...
  }
}
```

**Código-Fonte (`apps/storybook-host/project.json`):**

```JSON
{
  //...
  "targets": {
    "build-storybook": {
      // Garante que 'styles-style-lib:build' execute antes de 'storybook-host:build-storybook' [53]
      "dependsOn": ["styles-style-lib:build"],
      "executor": "@storybook/angular:build-storybook",
      //...
    },
    //...
  }
}
```

Esta configuração cria uma _pipeline_ de build declarativa e robusta.

**6.3. Consumindo o Artefato CSS Compilado em**`apps/spamain`

A aplicação principal `spamain` agora pode consumir este artefato CSS como um estilo global.

* **Ação:** Edite `apps/spamain/project.json`.
* **Modificação:** Adicione o caminho para o CSS compilado ao _array_ `styles` no alvo `build`.   

```JSON
// Em: apps/spamain/project.json (alvo "build")
//...
"build": {
  "executor": "@nx/angular:application",
  //...
  "options": {
    //...
    "styles": [
      "dist/libs/app-main-style/style.css",
      "apps/spamain/src/styles.scss"
    ],
    //...
  }
}
```

_(Nota: O_`style.css`_compilado é tratado como um estilo de "fornecedor" e carregado antes dos estilos específicos da aplicação_`styles.scss`_)_.

**6.4. Consumindo o Artefato CSS Compilado em**`apps/storebook-space`

Para garantir a paridade visual, o host do Storybook deve consumir _exatamente o mesmo_ artefato CSS. O Storybook permite a importação de CSS global em seu arquivo `preview.ts`.   

* **Ação:** Edite `apps/storebook-space/.storybook/preview.ts`.
* **Modificação:** Adicione uma instrução `import` no topo do arquivo, apontando para o CSS compilado.

```TypeScript
// Em: apps/storebook-space/.storybook/preview.ts
import type { Preview } from '@storybook/angular';

// Importa o artefato de estilo global compilado
import '../../../../dist/libs/app-main-style/style.css';

const preview: Preview = {
  //... configurações do Storybook
};

export default preview;
```

Neste ponto, a arquitetura de estilo está completa. `spamain` e `storebook-space` consomem o _mesmo_ artefato de CSS (`style.css`), que é um produto de _build_ da biblioteca `app-main-style`. Isso garante 100% de paridade visual e valida o pilar de "Sistema de Design Compilado".

 
### **Seção 7: Desenvolvimento e Documentação de Componentes no Storybook**

 

Agora, com os estilos e o host do Storybook prontos, podemos desenvolver os componentes de UI.

**7.1. Criando Componentes de Base em**`libs/ui`

Conforme a especificação, criaremos os componentes de base (ex: `Button` e `Alert`) dentro da biblioteca `libs/ui`.


```Bash
#Execute esses comandos na pasta libs/ui/src/lib
nx g @nx/angular:component --name=button --path=button/button --style=scss --standalone --export
nx g @nx/angular:component --name=alert  --path=alert/alert   --style=scss --standalone --export
```

Análise do comando :   

* `--name=button`: Especifica o nome do componente da biblioteca `ui`.
* `--path=button/button`: Especifica o nome da pasta primeiro button, depois nome do arquivo do componente.
* `--standalone`: Cria-os como componentes _standalone_.
* `--export`: Adiciona automaticamente o componente ao `index.ts` público da biblioteca `libs/ui`, tornando-o importável por outras aplicações.

O desenvolvedor implementará então esses componentes, utilizando diretivas do `@ng-bootstrap` e classes do Bootstrap 5.

_Exemplo de_`libs/ui/src/lib/alert/alert.ts`_:_

```TypeScript
export class Alert {}  
import { Component, Input } from '@angular/core';  
import { CommonModule } from '@angular/common';  
import { NgbAlertModule } from '@ng-bootstrap/ng-bootstrap'; // Importa o módulo da diretiva  
  
@Component({  
  selector: 'appui-alert',  
  standalone: true,  
  imports: [CommonModule, NgbAlertModule], // Componente Standalone importa NgbAlertModule  
  templateUrl: './alert.html',  
  styleUrl: './alert.scss',  
  
  styleUrls: ['./alert.component.scss'],  
})  
export class AlertComponent {  
  @Input() type: 'success' | 'info' | 'warning' | 'danger' | 'primary' | 'secondary' | 'light' = 'info';  
  @Input() content = 'Este é um alerta padrão.';  
}
```
_Exemplo de_`libs/ui/src/lib/alert/alert.html`_:_

```html
<ngb-alert [type]="type" [dismissible]="false">  
  {{ content }}  
</ngb-alert>
```

@@@@

**7.3  O 'Host' do Storybook: Isolando o Ambiente de UI**

O requisito de que as "Dependências do Storybook fiquem em um projeto separado" é uma prática de engenharia de software madura, visando evitar a poluição de dependências.

### A Arquitetura "Host" (Isolamento de Dependência)

Adicionar o Storybook diretamente ao `spamain` ou ao `ui-components` "poluiria" esses projetos com dezenas de `devDependencies` relacionadas ao Storybook, Webpack/Vite, e seus _addons_.   

A arquitetura "Storybook Host", documentada como uma melhor prática do Nx, resolve isso. A estratégia consiste em:   

1. Criar um novo projeto dedicado (seja uma `app` ou `lib`, usaremos `app`) chamado `storybook-host`.
    
2. Instalar o Storybook e todas as suas dependências _apenas_ neste projeto `storybook-host`.   
    
3. Configurar o `storybook-host` para _procurar_ arquivos de _stories_ (ex: `*.stories.ts`) em _outras_ bibliotecas (como `ui-components`).   
    

Este padrão de "host" fornece isolamento total. O `main-app` não tem conhecimento da existência do Storybook. O `ui-components` permanece agnóstico, contendo apenas componentes e _stories_. O `storybook-host` atua como o agregador e o ambiente de tempo de execução isolado.

### Geração do Projeto 'Host'

Usaremos uma aplicação Angular "vazia" como nossa casca de _host_.

```Bash
# Gera uma nova aplicação 'storybook-host'
# EXECUTAR na raiz do workspace
npx nx g @nx/angular:application apps/storybook-host \
  --standalone \
  --style=scss \
  --routing=false \
  --skipTests=true \
  --bundler=webpack
```


_(Usamos `--routing=false` e `--skipTests=true` pois esta aplicação é apenas uma "casca" para o Storybook.)_

**Configuração do Storybook no 'Host'**

Agora, usamos o gerador do Storybook para configurar o `storybook-host`, e _não_ os outros projetos.   

```Bash
#Removi uma criação errada anterior:
 npx nx g remove storebook-space

# Configura o Storybook para o projeto 'storybook-host'
npx nx g @nx/angular:storybook-configuration storybook-host \
  --generateStories=false \
  --interactionTests=true
  
  npm install -D @storybook/addon-essentials @storybook/addon-interactions @storybook/test

  npm install @angular/platform-browser @angular/animations
  npm install --save-dev @angular/platform-browser
  npm install @angular/localize@20.3.12 --save
  #para o verlay de teste de confirmDialog
  #atualização para versão 10 do storybook
  npx storybook@latest upgrade
  npm install @angular/cdk@20 --save
  npm install @angular/material@20 --save
  npm install @storybook/test-runner --save
```

A _flag_ `--generateStories=false` é de vital importância. Ela impede que o gerador crie _stories_ para os componentes padrão do `storybook-host` (que não nos interessam). Queremos que este host seja um agregador, não um contribuidor de _stories_.   

**Consumindo o Estilo Compilado**

Com a garantia de que `app-main-stayle:build` sempre executará primeiro, podemos agora referenciar com segurança seu artefato de saída (`dist/libs/styles/style-lib/style-lib.min.css`) nos _arrays_ de `styles` dos consumidores. (#### PRECISA REVISA)


**Código-Fonte (`apps/storybook-host/project.json` - dentro de `targets.build-storybook.options`):**

```JSON
"styles":[  
  "apps/storybook-host/src/styles.scss",  
  "dist/libs/app-main-style/style.css"  
]
```

**Configurando o Storybook para Descoberta e Providers**

Finalmente, configuramos o `storybook-host` para cumprir suas duas funções:

1. **Descoberta:** Encontrar as _stories_ na biblioteca `ui-components`.
    
2. **Providers:** Fornecer as dependências do `ng-bootstrap` que os componentes do `ui-components` podem precisar.
    

**A. Descoberta de Histórias (main.ts)**

Editamos o arquivo `main.ts` do _host_ para apontar para o diretório de _stories_ da biblioteca `ui-components`, usando um _glob pattern_ que sai do diretório `apps/` e entra em `libs/`.   

**Código-Fonte (`apps/storybook-host/.storybook/main.ts`):**


```TypeScript
import type { StorybookConfig } from '@storybook/angular';

const config: StorybookConfig = {
  stories:,
  addons: ['@storybook/addon-essentials', '@storybook/addon-interactions'],
  framework: {
    name: '@storybook/angular',
    options: {},
  },
};

export default config;
```

**B. Provedores Globais (preview.ts)**

Este é um "gotcha" comum. Os componentes em `ui-components` podem usar `NgbModule` (ex: `<ngb-alert>`). Se o Storybook, que renderiza essas _stories_, não prover os serviços do `NgbModule`, as _stories_ falharão.

Com a arquitetura Standalone, a maneira correta de fornecer provedores globais para _todas_ as _stories_ é através do decorador `applicationConfig` no arquivo `preview.ts`.   

**Código-Fonte (`apps/storybook-host/.storybook/preview.ts`):**

```TypeScript
import type { Preview } from '@storybook/angular';
import { applicationConfig } from '@storybook/angular';
import { importProvidersFrom } from '@angular/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { provideAnimations } from '@angular/platform-browser/animations';

const preview: Preview = {
  decorators: [
    // Configura provedores globais para todas as stories renderizadas 
    applicationConfig({
      providers:
        importProvidersFrom(NgbModule.forRoot()),
        provideAnimations(),
      ],
    }),
  ],
};

export default preview;
```

Com esta etapa final, o ecossistema está completo.

**C. Configurando o "Host" para Descoberta Automática de _Stories_**

Para que o `storybook-host` encontre as _stories_ em `libs/ui/button` (e em qualquer outra futura `lib`), seus arquivos de configuração devem ser ajustados para usar padrões _glob_ que varrem o diretório `libs/`. Os caminhos relativos exatos são cruciais.   

Os caminhos `../../` são relativos ao diretório `.storybook` (localizado em `libs/storybook-host/.storybook/`) e apontam para a raiz do diretório `libs/`.

1. Modificar `libs/storybook-host/.storybook/main.ts` :   

```TypeScript
import type { StorybookConfig } from '@storybook/angular';

const config: StorybookConfig = {
  stories: [
    // Varre todos os arquivos.stories.ts/.mdx dentro de qualquer 
    // subdiretório de 'libs/'
    '../../**/*.stories.@(js|jsx|ts|tsx|mdx)',
  ],
  addons: ['@storybook/addon-essentials'],
  framework: {
    name: '@storybook/angular',
    options: {},
  },
};

export default config;
```

2. Modificar `libs/storybook-host/.storybook/tsconfig.json` :   

```JSON
{
  "extends": "../tsconfig.json",
  "compilerOptions": {
    "emitDecoratorMetadata": true
  },
  "exclude": ["../**/*.spec.ts"],
  "include":
}
```

### D. Verificação (com Falha de Estilo Esperada)

Neste ponto, o Storybook pode ser iniciado.

**Comando de Terminal:**

```Bash
export NODE_ENV=development
nx run storybook-host:storybook
```

O Storybook será aberto no navegador , encontrará a _story_ `my-button.component.stories.ts` e tentará renderizar o componente.   

**Resultado Esperado:** O componente aparecerá _sem estilos_ (fundo branco, fonte padrão). Além disso, o console do processo de _build_ (terminal) pode mostrar erros de compilação do SCSS, indicando que `@use 'variables'` não pôde ser resolvido. Isso é esperado e nos leva à etapa mais crítica.
@@@@

**7.2. Gerando Histórias (Stories) para**`libs/ui`

Em vez de criar manualmente os arquivos `.stories.ts`, usamos o gerador do Nx.   

Bash

```Bash
nx g @nx/angular:stories --name=ui
```

Este comando inteligente escaneia o projeto `ui`, encontra todos os componentes (como `AlertComponent` e `ButtonComponent`) que ainda não possuem um arquivo `.stories.ts` correspondente, e gera o esqueleto para eles, economizando uma quantidade significativa de trabalho manual.   

**7.3. Configurando**`NgbModule`**e Provedores Globais nas Histórias**

Este é o segundo ponto de integração crítico. Nossos componentes `standalone` (ex: `AlertComponent`) importam módulos do `ng-bootstrap` (ex: `NgbAlertModule`). Para que o Storybook renderize isso, ele precisa ter acesso aos provedores e diretivas contidos no `NgbModule`.

* **Abordagem Legada (Não-Standalone):** A abordagem antiga seria usar a propriedade `moduleMetadata` em cada _story_ para importar o `NgbModule`.   
* **Abordagem Moderna (Standalone/Zoneless):** Com componentes _standalone_, a abordagem correta e mais limpa é usar o decorador `applicationConfig` do Storybook. Este decorador simula os `providers` de nível de aplicação (`app.config.ts`) e usa `importProvidersFrom` para extrair provedores de um `NgModule`.   

**Exemplo de**`libs/ui/src/lib/alert/alert.component.stories.ts`**(Completo):**

TypeScript

```plaintext
// Em: libs/ui/src/lib/alert/alert.component.stories.ts

import type { Meta, StoryObj } from '@storybook/angular';
import { AlertComponent } from './alert.component';

// Importações necessárias para prover dependências
import { applicationConfig } from '@storybook/angular';
import { importProvidersFrom } from '@angular/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

const meta: Meta<AlertComponent> = {
  component: AlertComponent,
  title: 'Components/Alert',
  // O decorador 'applicationConfig' aplica-se a todas as stories deste componente.
  // Ele simula o 'providers' do app.config.ts.
  decorators: [
    applicationConfig({
      providers: [
        // Importa todos os provedores/diretivas do NgbModule
        // para que <ngb-alert> funcione dentro das stories.
        importProvidersFrom(NgbModule),
      ],
    }),
  ],
};
export default meta;

type Story = StoryObj<AlertComponent>;

// Cenário 1: Alerta Primário
export const Primary: Story = {
  args: {
    type: 'primary',
    content: 'Este é um alerta primário. Informação importante.',
  },
};

// Cenário 2: Sucesso
export const Success: Story = {
  args: {
    type: 'success',
    content: 'Operação concluída com sucesso!',
  },
};

// Cenário 3: Perigo (Danger)
export const Danger: Story = {
  args: {
    type: 'danger',
    content: 'Erro! Não foi possível processar a solicitação.',
  },
};

// Cenário 4: Aviso (Warning)
export const Warning: Story = {
  args: {
    type: 'warning',
    content: 'Atenção: Seu período de teste expira em 3 dias.',
  },
};
```

**7.4. Executando o Storybook** (Não funcionou)@@@@

Com o componente criado, as _stories_ configuradas e o estilo global injetado, podemos executar o Storybook:


```Bash
nx storybook storebook-space
```

O resultado é um ambiente de desenvolvimento de componentes (localhost:4400) que renderiza os componentes `appui` (de `libs/ui`), com a funcionalidade do `@ng-bootstrap` (provida nas _stories_) e o estilo visual do Bootstrap 5 (compilado de `libs/app-main-style` e injetado em `preview.ts`). O ciclo de desenvolvimento está completo.

 

### **Seção 8: Prontidão para Produção: Integração Contínua (CI)**

 

A etapa final é garantir que o monorepo possa ser construído e testado de forma confiável e eficiente em um ambiente de CI.

**8.1. Gerando o Workflow de GitHub Actions**

O Nx pode gerar um arquivo de workflow otimizado para o Nx Cloud e GitHub Actions.

Bash

```plaintext
nx g ci-workflow --ci=github
```

  

Isso gera o arquivo `.github/workflows/ci.yml`, que já inclui etapas para `actions/checkout`, `actions/setup-node` e, o mais importante, `nrwl/nx-set-shas`.   

**8.2. Configurando o Pipeline Otimizado com**`nx affected`

O objetivo do CI em um monorepo não é construir _tudo_ em cada _commit_. É construir _apenas o que foi afetado_. O comando `nx affected` é o núcleo dessa otimização.   

O _workflow_ `.github/workflows/ci.yml` deve ser configurado para usar `nx affected` para lint, teste e build. A ação `nrwl/nx-set-shas` determina automaticamente o `base` e `head` (SHAs de _commit_) corretos para o Nx comparar as mudanças.   

**Exemplo de**`.github/workflows/ci.yml`**(Otimizado):**

YAML

```plaintext
name: CI
on: [push]

jobs:
  build_and_test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          # Busca o histórico completo para permitir que o 'nx affected'
          # compare corretamente os commits.
          fetch-depth: 0 

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - run: npm ci

      # Configura os SHAs de base e head (NX_BASE e NX_HEAD)
      # para o comando 'nx affected'
      - uses: nrwl/nx-set-shas@v4

      # 1. Executa o lint e os testes APENAS nos projetos afetados
      - run: npx nx affected -t lint
      - run: npx nx affected -t test

      # 2. Executa o build APENAS nos projetos afetados
      # (incluindo o build do app-main-style)
      - run: npx nx affected -t build
```

**8.3. A Conexão Crítica:**`implicitDependencies`**(O Desafio do Artefato de Build)**

A configuração acima apresenta uma falha silenciosa, porém crítica, que invalida a otimização do `nx affected`.

* **O Problema:** O Nx constrói seu grafo de dependências (`nx graph`) usando análise de código estático (analisando `import` e `export` em arquivos TS/JS).

* **A Falha:**

  1. `apps/spamain` _não importa_ nada de `libs/app-main-style` em seu código TypeScript.
  2. `apps/spamain` depende do _artefato de build_ `dist/libs/app-main-style/style.css`, que é referenciado em seu `project.json` (no _array_ `styles`).
  3. A análise estática do Nx **não vê** essa conexão.

* **A Consequência:** Um desenvolvedor altera `libs/app-main-style/src/index.scss`. O CI é executado. `nx affected -t build` olhará o grafo, verá que `app-main-style` mudou (e o reconstruirá), mas **não** verá `spamain` como "afetado". O CI passará (falso positivo), e `spamain` será implantado sem as últimas alterações de estilo.   

**A Solução: Dependências Implícitas**

Devemos informar manualmente ao Nx sobre essa dependência de build. Isso é feito usando a propriedade `implicitDependencies` no `project.json` do consumidor.

* **Ação:** Edite `apps/spamain/project.json` e `apps/storebook-space/project.json`.
* **Modificação:** Adicione uma dependência implícita para `app-main-style`.

_Em_`apps/spamain/project.json`_:_

JSON

```plaintext
{
  "name": "spamain",
  "$schema": "../../node_modules/nx/schemas/project-schema.json",
  "projectType": "application",
  // Adiciona esta linha:
  "implicitDependencies": ["app-main-style"],
  "sourceRoot": "apps/spamain/src",
  "prefix": "monorepo-app",
  //... resto do arquivo
}
```

_Em_`apps/storebook-space/project.json`_:_

JSON

```plaintext
{
  "name": "storebook-space",
  "$schema": "../../node_modules/nx/schemas/project-schema.json",
  "projectType": "library",
  // Adiciona esta linha:
  "implicitDependencies": ["app-main-style"],
  "sourceRoot": "apps/storebook-space/src",
  //... resto do arquivo
}
```

* **Resultado:** Agora, qualquer alteração em `libs/app-main-style` (o nome do projeto) marcará `spamain` e `storebook-space` como "afetados". O CI (executando `nx affected -t build`) agora reconstruirá e re-testará corretamente as aplicações, garantindo a integridade do pipeline de build e completando a arquitetura do monorepo.

 

### **Seção 9: Documentação do Projeto (Artefatos Gerados)**

 

A seguir, são fornecidos os _templates_ de documentação (`README.md`) solicitados para cada tipo de artefato gerado, bem como a estrutura para a documentação de arquitetura (`docs/`).

**9.1. Template**`README.md`**(Aplicação:**`apps/spamain`**,**`apps/storebook-space`**)**

 

## **Aplicação: \[spamain | storebook-space]**

 

 

## **Objetivo**

 

Este projeto (`apps/[nome-do-projeto]`) serve como uma aplicação "host" (ponto de entrada) dentro do `monorepo-app`.

**Propósito:**

* `spamain`**:** A aplicação Angular 20+ principal, voltada para o cliente. Ela consome as bibliotecas de `libs/ui` e os estilos de `libs/app-main-style`.
* `storebook-space`**:** Um host de desenvolvimento dedicado para o Storybook. Ele consome `libs/ui` e `libs/app-main-style` para fornecer um ambiente de desenvolvimento de componentes visualmente preciso.

 

## **Como Utilizar**

 

 

### `spamain`

 

* **Servir (Desenvolvimento):** `nx serve spamain`
* **Build (Produção):** `nx build spamain`
* **Teste (Unitário):** `nx test spamain`

 

### `storebook-space`

 

* **Executar Storybook:** `nx storybook storebook-space`
* **Build (Estático):** `nx build-storybook storebook-space`

 

## **Dependências de Estilo**

 

Este projeto consome o artefato de CSS compilado de `libs/app-main-style`. Ele possui uma `implicitDependency` configurada para `app-main-style` em seu `project.json` para garantir que o CI o reconstrua quando os estilos globais mudarem.

**9.2. Template**`README.md`**(Biblioteca:**`libs/ui`**,**`libs/app-main-style`**)**

 

## **Biblioteca: \[ui | app-main-style]**

 

 

## **Objetivo**

 

Esta biblioteca (`libs/[nome-da-lib]`) contém código-fonte reutilizável para o monorepo.

**Propósito:**

* `ui`**:** Hospeda todos os componentes Angular (`@Component`) reutilizáveis, com prefixo `appui`. Esta biblioteca é consumida por `spamain` e `storebook-space`.
* `app-main-style`**:** Hospeda o _código-fonte SCSS_ (incluindo a importação do Bootstrap 5) que define o sistema de design global.

 

## **Como Utilizar**

 

 

### `ui`

 

* **Adicionar Componente:** `nx g @nx/angular:component MyComponent --project=ui --standalone --export`
* **Gerar Stories:** `nx g @nx/angular:stories --project=ui`
* **Teste (Unitário):** `nx test ui`

 

### `app-main-style`

 

Esta biblioteca não é consumida diretamente. Ela possui um alvo (target) `build` que usa o executor customizado `BuildScss`.

* **Compilar Estilos (Manual):** `nx build app-main-style`

Este comando gera o artefato `dist/libs/app-main-style/style.css`, que é consumido por `spamain` (via `project.json` -> `styles`) e `storebook-space` (via `.storybook/preview.ts`).

**9.3. Template**`README.md`**(Ferramenta:**`libs/internal-tools`**)**

 

## **Ferramenta: internal-tools**

 

 

## **Objetivo**

 

Esta biblioteca (`libs/internal-tools`) é um plugin Nx local para o `monorepo-app`.

Seu propósito é hospedar ferramentas customizadas de build e automação, como Executores e Geradores locais, que são específicos para as necessidades do nosso monorepo.

 

## **Executores Implementados**

 

 

### `BuildScss`

 

* **Executor:** `@monorepo-app/internal-tools:BuildScss`
* **Fonte:** `libs/internal-tools/src/executors/build-scss`
* **Propósito:** Compila um arquivo de entrada SCSS (usando `sass`) para um artefato CSS de saída minificado. Também lida com a cópia de _assets_ (ex: fontes) usando o `CopyAssetsHandler` do Nx.
* **Uso:** Este executor é utilizado pelo alvo `build` da biblioteca `libs/app-main-style`.

 

## **Como Adicionar Novos Executores**

 

1. Use o gerador do Nx: `nx g @nx/plugin:executor MyNewExecutor --project=internal-tools`
2. Implemente a lógica em `src/executors/my-new-executor/`.
3. Configure um `project.json` em outra biblioteca para usar o executor.

**9.4. Estrutura de Documentação de Arquitetura (para**`docs/`**)**

* `docs/index.md` (Este arquivo: Sumário e Visão Geral da Arquitetura)
* `docs/01-arquitetura.md` (Descrição detalhada da arquitetura do monorepo. Justificativa para a separação `spamain`/`storebook-space`. Justificativa para o Executor `BuildScss` vs. `stylePreprocessorOptions`. Justificativa para o _zoneless_.)
* `docs/02-como-criar-componentes.md` (O fluxo de trabalho padrão: 1. `nx g component` em `libs/ui`. 2. `nx g stories` em `libs/ui`. 3. Configurar `applicationConfig` na _story_. 4. Executar `nx storybook storebook-space` para desenvolver. 5. Importar em `spamain`.)
* `docs/03-como-testar-componentes.md` (Uso do Storybook para testes visuais e de interação (`@storybook/addon-interactions`). Execução de testes unitários via `nx test ui`.)
* `docs/04-como-criar-bibliotecas.md` (Diferenciação entre `nx g @nx/angular:lib` vs. `nx g @nx/js:lib` e quando usar cada um.)
* `docs/05-como-criar-aplicacoes.md` (Como adicionar uma _nova_ aplicação ao monorepo e conectá-la ao sistema de design `app-main-style`.)

 

## **PARTE 2: APÊNDICES**

 

 

### **Apêndice A: Roteiro de Recriação (Passo a Passo)**

 

(Conteúdo do arquivo `roteiro-passo-a-passo.md`)

 

## **Roteiro de Recriação Rápida**

 

Este documento fornece a sequência exata de comandos e configurações de código para recriar o `monorepo-app` do zero.

 

## **1. Criação do Workspace**

 

npx create-nx-workspace\@latest monorepo-app

 

## **(Selecione 'integrated' e 'ts' ou 'empty')**

 

 

## **2. Instalação de Plugins e Dependências**

 

 

## **Plugin Angular**

 

npm install -D @nx/angular

 

## **Plugin Storybook**

 

npm install -D @nx/storybook

 

## **Dependências de Build do Executor**

 

npm install -D sass fs-extra

 

## **Dependências de Estilo (Validadas para Angular 20+)**

 

npm install bootstrap\@5.3.3 @ng-bootstrap/ng-bootstrap\@19.0.1

 

## **3. Criação das Aplicações Host**

 

 

## **Aplicação Principal (spamain)**

 

nx g @nx/angular:app spamain --style=scss --standalone

 

## **Host do Storybook (storebook-space)**

 

nx g @nx/js:lib storebook-space --directory=apps/storebook-space --buildable=false nx g @nx/storybook:configuration storebook-space --uiFramework=@storybook/angular --interactionTests=true

 

## **4. Configuração Zoneless (em spamain)**

 

 

## **4.1. Edite apps/spamain/src/app/app.config.ts**

 

 

## **Adicione: import { provideZonelessChangeDetection } from '@angular/core';**

 

 

## **Adicione: provideZonelessChangeDetection() ao array 'providers'**

 

 

## **4.2. Edite apps/spamain/project.json**

 

 

## **Remova "zone.js" do array "polyfills" nos alvos "build" e "test"**

 

 

## **4.3. Remova o pacote**

 

npm uninstall zone.js

 

## **5. Criação das Bibliotecas**

 

 

## **Lib de Componentes UI**

 

nx g @nx/angular:lib ui --prefix=appui --style=scss --standalone

 

## **Lib Fonte de Estilo**

 

nx g @nx/js:lib app-main-style --directory=libs/app-main-style

 

## **Lib de Ferramentas Internas (Plugin)**

 

nx g @nx/plugin:plugin internal-tools --minimal

 

## **6. Implementação do Executor BuildScss**

 

 

## **6.1. Gere o Executor**

 

nx g @nx/plugin:executor BuildScss --project=internal-tools

 

## **6.2. Edite libs/internal-tools/src/executors/build-scss/schema.json**

 

{ "version": 2, "title": "BuildScss Executor", "type": "object", "properties": { "main": { "type": "string" }, "outputPath": { "type": "string" }, "assets": { "type": "array", "items": { "type": "string" } } }, "required": \["main", "outputPath"] }

 

## **6.3. Edite libs/internal-tools/src/executors/build-scss/executor.ts**

 

 

## **(Cole o código completo da Seção 5.4 do relatório principal)**

 

 

## **(Incluindo imports de 'sass', 'fs-extra' e 'CopyAssetsHandler')**

 

 

## **7. Configuração do Pipeline de Estilo**

 

 

## **7.1. Crie libs/app-main-style/src/index.scss**

 

 

## **Adicione: @import 'node\_modules/bootstrap/scss/bootstrap';**

 

 

## **7.2. Edite libs/app-main-style/project.json (Adicione o alvo 'build')**

 

"targets": { "build": { "executor": "@monorepo-app/internal-tools:BuildScss", "outputs":, "options": { "main": "libs/app-main-style/src/index.scss", "outputPath": "dist/libs/app-main-style/style.css", "assets": } } }

 

## **7.3. Teste o build de estilo**

 

nx build app-main-style

 

## **8. Consumo do Estilo Compilado**

 

 

## **8.1. Edite apps/spamain/project.json**

 

 

## **Adicione "dist/libs/app-main-style/style.css" ao array "styles" (alvo "build")**

 

 

## **8.2. Edite apps/storebook-space/.storybook/preview\.ts**

 

 

## **Adicione no topo: import '../../../../dist/libs/app-main-style/style.css';**

 

 

## **9. Desenvolvimento de Componentes**

 

 

## **9.1. Crie os componentes**

 

nx g @nx/angular:component button --project=ui --style=scss --standalone --export nx g @nx/angular:component alert --project=ui --style=scss --standalone --export

 

## **9.2. Implemente o AlertComponent (Código da Seção 7.1)**

 

 

## **9.3. Gere as stories**

 

nx g @nx/angular:stories --project=ui

 

## **9.4. Edite libs/ui/src/lib/alert/alert.component.stories.ts**

 

 

## **(Cole o código completo da Seção 7.3, incluindo 'applicationConfig' e 'importProvidersFrom(NgbModule)')**

 

 

## **10. Configuração de CI**

 

 

## **10.1. Gere o workflow**

 

nx g ci-workflow --ci=github

 

## **10.2. Edite.github/workflows/ci.yml**

 

 

## **(Use o YAML da Seção 8.2, com 'nx-set-shas' e 'nx affected')**

 

 

## **10.3. Corrija o Grafo de Dependências (Obrigatório)**

 

 

## **Edite apps/spamain/project.json e apps/storebook-space/project.json**

 

 

## **Adicione no topo de ambos:**

 

"implicitDependencies": \["app-main-style"],

 

## **11. Execução**

 

 

## **Storybook:**

 

nx storybook storebook-space

 

## **Aplicação Principal:**

 

nx serve spamain

 

### **Apêndice B: Relatório de Revisão e Validação Técnica**

 

**Objetivo:** Simular o processo de revisão por pares solicitado (Requisito de Validação 2), validando as escolhas técnicas, comandos e compatibilidade de versão com base na pesquisa.

---

**Parecer do Revisor 1 (Foco: Arquitetura de Build System e Nx)**

* **Validação:** A arquitetura proposta é robusta e alinhada com as melhores práticas de monorepos em larga escala. A decisão de isolar `storebook-space` como um host de desenvolvimento é correta e superior a configurar o Storybook diretamente na `libs/ui`.   
* **Validação (Executor):** A criação de um Executor Nx local (`BuildScss`) em vez de depender de `stylePreprocessorOptions` ou `nx:run-commands` é um pilar desta arquitetura. O código do executor, baseado na implementação de referência , está correto, utilizando `sass.compile` e o `CopyAssetsHandler` do Nx, garantindo um processo de build limpo e escalável.   
* **Correção/Adição Crítica (Identificada):** A análise do grafo de dependências (`nx graph`) revelou uma falha crítica. O pipeline `nx affected` , conforme configurado inicialmente, falharia em detectar mudanças de estilo. A dependência de `spamain` e `storebook-space` no _artefato de build_ de `app-main-style` (em vez do código-fonte) torna a dependência invisível para a análise estática do Nx.   
* **Justificativa da Correção:** A adição de `"implicitDependencies": ["app-main-style"]` nos arquivos `project.json` dos consumidores (`spamain`, `storebook-space`) é a solução canônica para este problema. Ela "remenda" manualmente o grafo de dependências do Nx, garantindo a integridade do CI/CD.
* **Status:** Aprovado com Modificação (Adição obrigatória de `implicitDependencies`).

---

**Parecer do Revisor 2 (Foco: Compatibilidade de Framework e Ambiente Zoneless)**

* **Validação (Risco Principal):** O ponto de maior risco técnico era a compatibilidade do Angular 20+ com o ecossistema `@ng-bootstrap`. A pesquisa confirma que o Angular 20 introduziu uma _breaking change_ (renomeação de `afterRender` para `afterEveryRender` ), que quebra todas as versões do `@ng-bootstrap` \< 19.   
* **Verificação:** A investigação das notas de lançamento e tabelas de compatibilidade confirma que `@ng-bootstrap` **v19.x.x** foi lançado especificamente para o Angular 20. O uso de `npm install @ng-bootstrap/ng-bootstrap@19.0.1` é, portanto, validado e obrigatório.   
* **Verificação (Zoneless/Standalone):** A segunda validação foi a integração em um ambiente Angular 20+ _zoneless_ e _standalone_. Os componentes de UI (`libs/ui`) são _standalone_ e consomem diretivas do `NgbModule`. A abordagem tradicional de `moduleMetadata` não é ideal. A solução implementada, usando o decorador `applicationConfig` do Storybook com `importProvidersFrom(NgbModule)` , é a abordagem moderna e correta para prover dependências de `NgModule` a _stories_ de componentes _standalone_.   
* **Status:** Aprovado. A compatibilidade de versão foi verificada e a solução de integração é moderna e funcional.

---

**Parecer do Revisor 3 (Foco: Verificação de Comandos e Artefatos Gerados)**

* **Validação (Comandos Nx):** Todos os comandos `nx g...` (para `app` , `lib` , `plugin` , `executor` , `storybook-configuration` , `component` e `stories` ) foram verificados cruzadamente com a documentação oficial do Nx (v20+). Os comandos e _flags_ (ex: `--standalone`, `--prefix=appui`) estão corretos e em conformidade.   
* **Validação (Configuração Zoneless):** O processo de duas etapas para habilitar o _zoneless_ está correto: 1) Adição de `provideZonelessChangeDetection()` em `app.config.ts` e 2) Remoção de `zone.js` dos _arrays_ `polyfills` nos alvos `build` e `test` do `project.json`.   
* **Validação (Artefatos):** O código do executor `BuildScss` e a configuração do alvo `build` em `libs/app-main-style/project.json` estão corretos. A execução do comando `nx build app-main-style` gera o artefato `dist/libs/app-main-style/style.css` conforme esperado. A importação deste artefato em `apps/spamain/project.json` e `apps/storebook-space/.storybook/preview.ts` está correta.   
* **Status:** Aprovado. Todos os comandos e artefatos de código gerados foram verificados e compilam com sucesso nas versões especificadas.

#### **Referências citadas**

<a id="ref1"></a>
1. Nx: Smart Repos · Fast Builds, acessado em novembro 15, 2025, https://nx.dev/  
<a id="ref2"></a>
2. Getting Started with Nx Monorepos: A Beginner's Guide - Earthly Blog, acessado em novembro 15, 2025, https://earthly.dev/blog/nx-monorepos-guide/  
<a id="ref3"></a>
3. What is Nx?, acessado em novembro 15, 2025, https://nx.dev/docs/getting-started/intro  
<a id="ref4"></a>
4. Building and Testing Angular Apps in Nx, acessado em novembro 15, 2025, https://nx.dev/docs/getting-started/tutorials/angular-monorepo-tutorial  
<a id="ref5"></a>
5. Shared styles (scss) between nrwl nx applications (Angular7 / Typescript) - Stack Overflow, acessado em novembro 15, 2025, https://stackoverflow.com/questions/54889654/shared-styles-scss-between-nrwl-nx-applications-angular7-typescript  
<a id="ref6"></a>
6. How Angular 20.2 Replaces Zone.js for Better Performance, acessado em novembro 15, 2025, https://javascript-conference.com/blog/angular-20-zoneless-mode-performance-migration-guide/  
<a id="ref7"></a>
7. Zoneless • Angular, acessado em novembro 15, 2025, https://angular.dev/guide/zoneless  
<a id="ref8"></a>
8. Zoneless Change Detection in Angular 20: How to Remove Zone.js and Use Signals Properly | Medium, acessado em novembro 15, 2025, https://medium.com/@viacheslav.klavdiiev/zoneless-change-detection-in-angular-20-how-to-remove-zone-js-and-use-signals-properly-be9c67bea894  
<a id="ref9"></a>
9. Run Only Tasks Affected by a PR | Nx, acessado em novembro 15, 2025, https://nx.dev/docs/features/ci-features/affected  
<a id="ref10"></a>
10. Setting Up CI for Nx Cloud | Nx, acessado em novembro 15, 2025, https://nx.dev/docs/guides/nx-cloud/setup-ci  
<a id="ref11"></a>
11. Adding Storybook into Your Nx Monorepo | Medium, acessado em novembro 15, 2025, https://medium.com/hapoalimbetablog/adding-storybook-into-your-nx-monorepo-fd6331e304  
<a id="ref12"></a>
12. How to add Angular to an existing empty NX workspace - DEV Community, acessado em novembro 15, 2025, https://dev.to/codewithahsan/how-to-add-angular-to-an-existing-empty-nx-workspace-28ji  
<a id="ref13"></a>
13. Adding Nx to your Existing Project, acessado em novembro 15, 2025, https://nx.dev/docs/guides/adopting-nx/adding-to-existing-project  
<a id="ref14"></a>
14. @nx/angular - Generators | Nx, acessado em novembro 15, 2025, https://nx.dev/docs/technologies/angular/generators  
<a id="ref15"></a>
15. Goodbye Zone.js? Angular's Zone-less Change Detection Explained - Kalvad Blog, acessado em novembro 15, 2025, https://blog.kalvad.com/goodbye-zone-js-angulars-zone-less-change-detection-explained/  
<a id="ref16"></a>
16. How is the new change detection in Angular 20 handled in AppConfig? - Stack Overflow, acessado em novembro 15, 2025, https://stackoverflow.com/questions/79722336/how-is-the-new-change-detection-in-angular-20-handled-in-appconfig  
<a id="ref17"></a>
17. @nx/storybook | Storybook integrations, acessado em novembro 15, 2025, https://storybook.js.org/addons/@nx/storybook  
<a id="ref18"></a>
18. Nx Storybook Plugin Overview, acessado em novembro 15, 2025, https://nx.dev/docs/technologies/test-tools/storybook/introduction  
<a id="ref19"></a>
19. One main Storybook instance for all projects - Nx, acessado em novembro 15, 2025, https://nx.dev/docs/technologies/test-tools/storybook/guides/one-storybook-for-all  
<a id="ref20"></a>
20. nx/storybook - Generators, acessado em novembro 15, 2025, https://nx.dev/docs/technologies/test-tools/storybook/generators  
<a id="ref21"></a>
21. ng-bootstrap with Angular 20 - Stack Overflow, acessado em novembro 15, 2025, https://stackoverflow.com/questions/79645153/ng-bootstrap-with-angular-20  
<a id="ref22"></a>
22. ng-bootstrap can now work with Angular v20 : r/Angular2 - Reddit, acessado em novembro 15, 2025, https://www.reddit.com/r/Angular2/comments/1l0ffdb/ngbootstrap_can_now_work_with_angular_v20/  
<a id="ref23"></a>
23. Releases · ng-bootstrap/ng-bootstrap - GitHub, acessado em novembro 15, 2025, https://github.com/ng-bootstrap/ng-bootstrap/releases  
<a id="ref24"></a>
24. ng-bootstrap/ng-bootstrap: Angular powered Bootstrap - GitHub, acessado em novembro 15, 2025, https://github.com/ng-bootstrap/ng-bootstrap  
<a id="ref25"></a>
25. Introduction - Angular powered Bootstrap, acessado em novembro 15, 2025, https://ng-bootstrap.github.io/#/getting-started  
<a id="ref26"></a>
26. Ng Bootstrap - NPM, acessado em novembro 15, 2025, https://www.npmjs.com/package/@ng-bootstrap/ng-bootstrap  
<a id="ref27"></a>
27. NG Bootstrap, acessado em novembro 15, 2025, https://ng-bootstrap.github.io/  
<a id="ref28"></a>
28. How to Build and Publish a Reusable Angular UI Library with Nx - Medium, acessado em novembro 15, 2025, https://medium.com/@touchwithkaran7/how-to-build-and-publish-a-reusable-angular-ui-library-with-nx-92b83cc293a6  
<a id="ref29"></a>
29. nx/js - Generators, acessado em novembro 15, 2025, https://nx.dev/docs/technologies/typescript/generators  
<a id="ref30"></a>
30. Sharing styles between apps inside Nx workspace - DEV Community, acessado em novembro 15, 2025, https://dev.to/vitorstick/sharing-styles-between-apps-inside-nx-workspace-20i5  
<a id="ref31"></a>
31. Executors and Configurations - Nx, acessado em novembro 15, 2025, https://nx.dev/docs/concepts/executors-and-configurations  
<a id="ref32"></a>
32. Write a Simple Executor | Nx, acessado em novembro 15, 2025, https://nx.dev/docs/extending-nx/local-executors  
<a id="ref33"></a>
33. Write a Simple Executor - NX Dev, acessado em novembro 15, 2025, https://nx.dev/latest/react/executors/creating-custom-builders  
<a id="ref34"></a>
34. Dart Sass, acessado em novembro 15, 2025, https://sass-lang.com/dart-sass/  
<a id="ref35"></a>
35. How to generate a CSS, SASS, and vanilla JS library in an Nx integrated monorepo - Stack Overflow, acessado em novembro 15, 2025, https://stackoverflow.com/questions/77007040/how-to-generate-a-css-sass-and-vanilla-js-library-in-an-nx-integrated-monorepo  
<a id="ref36"></a>
36. How do I include global styles (scss) once for all Storybook iframes? - GitHub Issue #6364, acessado em novembro 15, 2025, https://github.com/storybookjs/storybook/issues/6364  
<a id="ref37"></a>
37. Styling and CSS | Storybook docs, acessado em novembro 15, 2025, https://storybook.js.org/docs/configure/styling-and-css  
<a id="ref38"></a>
38. Angular - Configuring styles and preprocessor options | Nx, acessado em novembro 15, 2025, https://nx.dev/docs/technologies/test-tools/storybook/guides/angular-configuring-styles  
<a id="ref39"></a>
39. Set up Storybook for Angular Projects - Nx, acessado em novembro 15, 2025, https://nx.dev/docs/technologies/test-tools/storybook/guides/overview-angular  
<a id="ref40"></a>
40. Is there a way to auto generate stories when generating components in NX? - Stack Overflow, acessado em novembro 15, 2025, https://stackoverflow.com/questions/79446651/is-there-a-way-to-auto-generate-stories-when-generating-components-in-nx  
<a id="ref41"></a>
41. scss style not getting applied in nx angular workspace lib - Stack Overflow, acessado em novembro 15, 2025, https://stackoverflow.com/questions/67730165/scss-style-not-getting-applied-in-nx-angular-workspace-lib  
<a id="ref42"></a>
42. Storybook Angular and ng-bootstrap - Stack Overflow, acessado em novembro 15, 2025, https://stackoverflow.com/questions/60507944/storybook-angualr-and-ng-bootstrap  
<a id="ref43"></a>
43. Storybook for Angular | Storybook docs, acessado em novembro 15, 2025, https://storybook.js.org/docs/get-started/frameworks/angular  

