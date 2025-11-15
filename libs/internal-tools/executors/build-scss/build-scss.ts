import { PromiseExecutor } from '@nx/devkit';
import { BuildScssExecutorSchema } from './schema';

const runExecutor: PromiseExecutor<BuildScssExecutorSchema> = async (
  options
) => {
  console.log('Executor ran for BuildScss', options);
  return {
    success: true,
  };
};

export default runExecutor;
