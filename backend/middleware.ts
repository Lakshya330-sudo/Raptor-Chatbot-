import type { NextFunction, Request, Response } from "express";
import { createSupabaseClient } from "./client";
import { prisma } from "./db";
import { email } from "zod";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

const client = createSupabaseClient();

export async function middleware(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization;

    const data = await client.auth.getUser(token);
    const userId = data.data.user?.id;
    if (userId) {
        try {
            console.log({
                id: userId,
                supabaseId: userId,
                email: data.data.user?.email!,
                provider:data.data.user?.app_metadata.provider === "google" ? "Google" : "GitHub",
                name: data.data.user?.user_metadata.full_name || "Unknown"
            })
            await prisma.user.create({
                data: {
                    id: userId,
                    supabaseId: userId,
                    email: data.data.user?.email!,
                    provider:data.data.user?.app_metadata.provider === "google" ? "Google" : "GitHub",
                    name: data.data.user?.user_metadata.full_name || "Unknown"
                }
            })
        } catch (e) {
        }
        req.userId = userId;
        next();
    } else {
        res.status(401).json({ error: "Unauthorized" });
    }
}