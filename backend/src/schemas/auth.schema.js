const { z } = require("zod");
const { currency } = require("./common");

const password = z.string().min(8).regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, "Password must contain letters and numbers");

const register = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().email().transform((value) => value.toLowerCase()),
    password,
    currency: currency.optional(),
    timezone: z.string().trim().min(1).optional()
  })
});

const login = z.object({
  body: z.object({
    email: z.string().email().transform((value) => value.toLowerCase()),
    password: z.string().min(1)
  })
});

const updateProfile = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    currency: currency.optional(),
    timezone: z.string().trim().min(1).optional()
  }).strict().refine((data) => Object.keys(data).length > 0, "At least one field is required")
});

module.exports = { register, login, updateProfile };
