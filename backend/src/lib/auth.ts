import { jwtVerify, SignJWT } from "jose";
import { env } from "../env";

const secret = new TextEncoder().encode(env.JWT_SECRET);

export function signToken(userId: string): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

/** Devolve o id do usuário, ou null se o token faltar, expirar ou for inválido. */
export async function userIdFromHeader(header: string | null): Promise<string | null> {
  const token = header?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
