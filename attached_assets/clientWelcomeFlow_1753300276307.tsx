
import React, { useState } from 'react';

export default function ClientWelcome({ onContinue }) {
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(0);

  const handleOTPSubmit = () => {
    if (otp === '123456') {
      setStep(1);
    } else {
      alert('Invalid OTP');
    }
  };

  if (step === 0) {
    return (
      <div className="p-6 max-w-md mx-auto bg-white rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-4">Enter OTP to access your wedding portal</h2>
        <input
          className="border p-2 w-full mb-4"
          type="text"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />
        <button className="bg-pink-600 text-white px-4 py-2 rounded" onClick={handleOTPSubmit}>Continue</button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">💫 Welcome to Your Wedding Portal</h1>
      <p className="mt-2">You can now upload your outfit documents, RSVP guest list, and view your event timeline.</p>
      <button onClick={onContinue} className="mt-4 bg-pink-700 text-white px-4 py-2 rounded">Go to Dashboard</button>
    </div>
  );
}
