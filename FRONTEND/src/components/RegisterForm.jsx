import React, { useState } from 'react';
import { registerUser } from '../api/user.api';
import { useDispatch } from 'react-redux';
import { login } from '../store/slice/authSlice';
import { useNavigate } from '@tanstack/react-router';

const RegisterForm = ({state}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault();    
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const data = await registerUser(name, password, email);
      setLoading(false);
      dispatch(login(data.user))
      navigate({to:"/dashboard"})
      setLoading(false);
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div onSubmit={handleSubmit} className="bg-white shadow-lg rounded-lg px-8 pt-8 pb-8 mb-4 border border-[#E5E7EB]">
        <h2 className="text-3xl font-bold text-center mb-8 text-[#1E40AF]">Create an Account</h2>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        <div className="mb-4">
          <label className="block text-[#1E40AF] text-sm font-medium mb-2" htmlFor="name">
            Full Name
          </label>
          <input
            className="w-full px-4 py-3 bg-[#F3F4F6] border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] text-[#1E40AF] placeholder-[#9CA3AF]"
            id="name"
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-[#1E40AF] text-sm font-medium mb-2" htmlFor="email">
            Email
          </label>
          <input
            className="w-full px-4 py-3 bg-[#F3F4F6] border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] text-[#1E40AF] placeholder-[#9CA3AF]"
            id="email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-[#1E40AF] text-sm font-medium mb-2" htmlFor="password">
            Password
          </label>
          <input
            className="w-full px-4 py-3 bg-[#F3F4F6] border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] text-[#1E40AF] placeholder-[#9CA3AF]"
            id="password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>
    
        
        <div className="flex items-center justify-between">
          <button
            className={`bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] w-full transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            type="submit"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </div>
        
        <div className="text-center mt-4">
          <p className="cursor-pointer text-sm text-[#9CA3AF]">
            Already have an account? <span onClick={()=>state(true)} className="text-[#3B82F6] hover:text-[#2563EB] font-medium">Sign In</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;