// src/pages/api/vault/[id].ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import VaultItem from '../../../models/VaultItem';
import User from '../../../models/User';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { query: { id }, method } = req;
  const session = await getSession({ req });

  if (!session || !session.user?.email) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  await dbConnect();
  
  const user = await User.findOne({ email: session.user.email });
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  // Find the item and ensure it belongs to the logged-in user
  const vaultItem = await VaultItem.findOne({ _id: id, userId: user._id });
  if (!vaultItem) {
    return res.status(404).json({ success: false, message: 'Item not found or you do not have permission.' });
  }

  switch (method) {
    case 'PUT':
      try {
        // The password in req.body.encryptedPassword is already encrypted by the client
        const updatedItem = await VaultItem.findByIdAndUpdate(id, req.body, {
          new: true,
          runValidators: true,
        });
        res.status(200).json({ success: true, data: updatedItem });
      } catch (error) {
        res.status(400).json({ success: false, message: 'Could not update item.' });
      }
      break;

    case 'DELETE':
      try {
        await VaultItem.deleteOne({ _id: id });
        res.status(200).json({ success: true, data: {} });
      } catch (error) {
        res.status(400).json({ success: false, message: 'Could not delete item.' });
      }
      break;

    default:
      res.setHeader('Allow', ['PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
      break;
  }
}