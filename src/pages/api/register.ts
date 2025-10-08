// src/pages/api/register.ts
import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../lib/dbConnect';
import User from '../../models/User';
import bcrypt from 'bcryptjs';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  await dbConnect();

  const { email, password } = req.body;

  if (!email || !password || password.length < 6) {
    return res.status(422).json({ message: 'Invalid input. Password should be at least 6 characters long.' });
  }

  const existingUser = await User.findOne({ email: email });

  if (existingUser) {
    return res.status(422).json({ message: 'User already exists!' });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const newUser = new User({
    email,
    password: hashedPassword,
  });

  await newUser.save();

  res.status(201).json({ message: 'Created user!' });
}