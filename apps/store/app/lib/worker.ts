import { createContext } from 'react-router';

/** The Worker's bindings and execution context, handed to every loader and action. */
export interface WorkerContext {
  env: Env;
  ctx: ExecutionContext;
}

export const workerContext = createContext<WorkerContext>();
