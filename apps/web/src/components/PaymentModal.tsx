import React, { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe("pk_test_..."); // TODO: Add your Stripe publishable key

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose }) => {
  const [selectedPlan, setSelectedPlan] = useState("");

  const handlePayment = async () => {
    const stripe = await stripePromise;
    if (!stripe) return;

    // TODO: Create payment intent on backend and get client secret
    // const { clientSecret } = await fetch('/api/create-payment-intent', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ plan: selectedPlan }),
    // }).then(r => r.json());

    // const { error } = await stripe.confirmCardPayment(clientSecret);
    // if (error) {
    //   console.error(error);
    // } else {
    //   onClose();
    // }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full"
      onClick={onClose}
    >
      <div
        className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Upgrade Your Account
          </h3>
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                id="basic"
                type="radio"
                value="basic"
                checked={selectedPlan === "basic"}
                onChange={(e) => setSelectedPlan(e.target.value)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
              />
              <label
                htmlFor="basic"
                className="ml-3 block text-sm font-medium text-gray-700"
              >
                Basic Plan - $9.99/month
              </label>
            </div>
            <div className="flex items-center">
              <input
                id="premium"
                type="radio"
                value="premium"
                checked={selectedPlan === "premium"}
                onChange={(e) => setSelectedPlan(e.target.value)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
              />
              <label
                htmlFor="premium"
                className="ml-3 block text-sm font-medium text-gray-700"
              >
                Premium Plan - $19.99/month
              </label>
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="mr-3 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={!selectedPlan}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              Upgrade
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
