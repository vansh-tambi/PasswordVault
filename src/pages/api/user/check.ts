// src/pages/api/user/check.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });

  if (!session || !(session.user as any)?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  await dbConnect();
  
  const user = await User.findById((session.user as any).id).select('passwordCheck');

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.status(200).json({ success: true, passwordCheck: user.passwordCheck });
}