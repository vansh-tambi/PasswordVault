import NextAuth, { Session, User } from 'next-auth';
import { JWT } from 'next-auth/jwt';
import CredentialsProvider from 'next-auth/providers/credentials';
import dbConnect from '../../../lib/dbConnect';
import UserModel from '../../../models/User';
import bcrypt from 'bcryptjs';

const useSecureCookies = process.env.NODE_ENV === 'production';

export default NextAuth({
  session: {
    strategy: 'jwt',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          throw new Error("Invalid credentials provided.");
        }
        await dbConnect();
        const user = await UserModel.findOne({ email: credentials.email });
        if (!user || !user.password) {
          throw new Error('No user found with this email!');
        }
        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) throw new Error('Incorrect password!');
        return { email: user.email, id: user._id.toString() };
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  // NEW: Explicitly define cookie settings for security and compatibility
  cookies: {
    sessionToken: {
      name: `${useSecureCookies ? '__Secure-' : ''}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies,
        domain: useSecureCookies ? '.yourdomain.com' : 'localhost' // Replace .yourdomain.com in production
      }
    }
  }
});