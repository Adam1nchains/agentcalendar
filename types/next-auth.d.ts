import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      image?: string | null;
      timezone: string;
    };
  }

  interface User {
    timezone: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    timezone?: string;
  }
}
