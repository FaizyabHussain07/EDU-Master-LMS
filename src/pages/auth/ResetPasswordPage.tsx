import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export const ResetPasswordPage = () => (
  <div className="text-center space-y-4">
    <h2 className="text-2xl font-bold">Reset Password</h2>
    <p className="text-gray-500">Enter your email to receive a reset link.</p>
    <input type="email" placeholder="Email" className="w-full p-3 border rounded-xl" />
    <button className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl">Send Link</button>
    <Link to={ROUTES.LOGIN} className="block text-sm text-blue-600 font-bold">Back to Login</Link>
  </div>
);

export default ResetPasswordPage;
