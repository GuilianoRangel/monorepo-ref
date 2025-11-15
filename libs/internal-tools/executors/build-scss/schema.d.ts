export interface BuildScssExecutorSchema {/**
   * O arquivo SCSS de ponto de entrada a ser compilado.
   * Ex.: "src/lib/styles/main.scss"
   */
  main: string;

  /**
   * Diretório de saída para o CSS compilado.
   * Ex.: "dist/libs/shared-styles"
   */
  outputPath: string;

  /**
   * Lista de caminhos (relativos ao root do projeto) para copiar junto com a saída.
   * Ex.: ["src/assets", "src/lib/fonts"]
   */
  assets?: string[];
}
