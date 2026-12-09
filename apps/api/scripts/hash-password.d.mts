/** Types for the user script, which runs as plain JavaScript under Node. */
export declare const ITERATIONS: number;
export declare function passwordHash(
  password: string,
  salt: string,
  iterations: number,
  pepper: string,
): Promise<string>;
