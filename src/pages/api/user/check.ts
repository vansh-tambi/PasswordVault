import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';
import { encrypt } from '../../../lib/crypto'; // ensure this helper exists

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSession({ req });

    if (!session || !(session.user as any)?.id) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    await dbConnect();

    const userId = (session.user as any).id;
    const user = await User.findById(userId).select('+password +passwordCheck'); // ensure password field is fetched

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // If vault not initialized, set master password = login password
    if (!user.passwordCheck) {
      const encryptedCheck = encrypt('__vault_check__', user.password); // use existing login password
      user.passwordCheck = encryptedCheck;
      await user.save();
      console.log(`Vault initialized for user ${userId}`);
    }

    return res.status(200).json({
      success: true,
      passwordCheck: user.passwordCheck,
      message: user.passwordCheck ? 'Vault verified or initialized' : 'Vault initialized'
    });

  } catch (error: any) {
    console.error('Vault init error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
