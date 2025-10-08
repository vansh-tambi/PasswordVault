import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';
import bcrypt from 'bcryptjs';

export default NextAuth({
  session: {
    // Use JSON Web Tokens for session handling
    strategy: 'jwt',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      async authorize(credentials) {
        // Ensure credentials are provided
        if (!credentials?.email || !credentials.password) {
          throw new Error("Invalid credentials provided.");
        }
        
        // Connect to the database
        await dbConnect();

        // Find the user by email
        const user = await User.findOne({ email: credentials.email });
        if (!user || !user.password) {
          throw new Error('No user found with this email!');
        }

        // Check if the password is correct
        const isValid = await bcrypt.compare(
          credentials.password,
          user.password
        );
        
        if (!isValid) {
          throw new Error('Incorrect password!');
        }

        // If credentials are valid, return the user object with the ID
        return { email: user.email, id: user._id.toString() };
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  
  // Callbacks are used to control what happens when an action is performed.
  callbacks: {
    // This callback is called whenever a JWT is created or updated.
    jwt({ token, user }) {
      // When the user signs in, the `user` object is available.
      // We add the user's ID to the token here.
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    // This callback is called whenever a session is checked.
    session({ session, token }) {
      // We take the user ID from the token and add it to the session object.
      // This makes it available on the client-side.
      session.user.id = token.id;
      return session;
    },
  },
  pages: {
    // Tell NextAuth to use our custom login page
    signIn: '/login',
  }
});