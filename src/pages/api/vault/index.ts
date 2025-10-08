import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import VaultItem from '../../../models/VaultItem';
import User from '../../../models/User';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });

  if (!session || !(session.user as any)?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  const userId = (session.user as any).id;

  await dbConnect();

  if (req.body.passwordCheck) {
  await User.findByIdAndUpdate(userId, { passwordCheck: req.body.passwordCheck });

  
  await dbConnect();

  switch (req.method) {
    case 'GET':
      const vaultItems = await VaultItem.find({ userId: userId }).sort({ createdAt: -1 });
      res.status(200).json({ success: true, data: vaultItems });
      break;

    case 'POST':
      const { passwordCheck, ...itemData } = req.body;
      try {
        if (passwordCheck) {
          await User.findByIdAndUpdate(userId, { passwordCheck: passwordCheck });
        }
        const vaultItem = await VaultItem.create({ ...itemData, userId: userId });
        res.status(201).json({ success: true, data: vaultItem });
      } catch (error) {
        res.status(400).json({ success: false, message: 'Could not create item.' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
      break;
  }
}