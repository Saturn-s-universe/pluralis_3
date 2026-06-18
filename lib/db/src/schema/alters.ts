import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const altersTable = pgTable("alters", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  pronouns: text("pronouns"),
  description: text("description"),
  role: text("role"),
  color: text("color"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAlterSchema = createInsertSchema(altersTable).omit({ id: true, createdAt: true });
export type InsertAlter = z.infer<typeof insertAlterSchema>;
export type Alter = typeof altersTable.$inferSelect;
