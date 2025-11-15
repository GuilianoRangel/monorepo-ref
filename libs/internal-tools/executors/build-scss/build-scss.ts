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
