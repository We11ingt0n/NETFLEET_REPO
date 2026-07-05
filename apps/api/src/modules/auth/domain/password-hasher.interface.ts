/**
 * Porta (interface) do domínio para hashing de senha.
 * A implementação concreta (bcrypt) fica na infraestrutura — o domínio não conhece bcrypt.
 */
export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

export interface IPasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}
