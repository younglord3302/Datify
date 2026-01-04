import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Heart,
  Users,
  MessageCircle,
  Settings,
  Crown,
  MessageSquare,
} from "lucide-react";
import PaymentModal from "./PaymentModal";
import FeedbackModal from "./FeedbackModal";

const Navigation: React.FC = () => {
  const location = useLocation();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Mock notification counts - in real app, these would come from context/state
  const notifications = {
    matches: 3,
    messages: 7,
  };

  const navItems = [
    { path: "/", label: "Swipe", icon: Heart, color: "text-pink-500" },
    {
      path: "/matches",
      label: "Matches",
      icon: Users,
      color: "text-blue-500",
      badge: notifications.matches,
    },
    {
      path: "/messages",
      label: "Messages",
      icon: MessageCircle,
      color: "text-green-500",
      badge: notifications.messages,
    },
    {
      path: "/settings",
      label: "Settings",
      icon: Settings,
      color: "text-gray-500",
    },
  ];

  return (
    <>
      <nav className="bg-white/95 backdrop-blur-lg shadow-lg fixed bottom-0 left-0 right-0 md:top-0 md:bottom-auto z-10 border-t md:border-t-0 md:border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo/Brand */}
            <div className="hidden md:flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-brand-primary to-pink-600 rounded-lg flex items-center justify-center">
                  <Heart className="h-5 w-5 text-white" />
                </div>
                <span className="font-display font-bold text-xl text-gray-900">
                  DateMate
                </span>
              </Link>
            </div>

            {/* Navigation Items */}
            <div className="flex space-x-2 md:space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative flex flex-col md:flex-row items-center px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 group ${
                      isActive
                        ? "text-brand-primary bg-brand-primary/10"
                        : "text-gray-600 hover:text-brand-primary hover:bg-gray-50"
                    }`}
                    aria-label={item.label}
                  >
                    <div className="relative">
                      <Icon
                        className={`h-6 w-6 md:h-5 md:w-5 ${
                          isActive ? "text-brand-primary" : item.color
                        } transition-colors`}
                      />
                      {item.badge && item.badge > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse">
                          {item.badge > 9 ? "9+" : item.badge}
                        </span>
                      )}
                    </div>
                    <span className="hidden md:inline mt-1 md:mt-0 md:ml-2 text-xs md:text-sm">
                      {item.label}
                    </span>
                    {isActive && (
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-brand-primary rounded-full md:hidden"></div>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Upgrade Button */}
            <button
              onClick={() => setShowPaymentModal(true)}
              className="hidden md:flex items-center space-x-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-lg hover:from-yellow-500 hover:to-orange-600 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
              aria-label="Upgrade to premium"
            >
              <Crown className="h-4 w-4" />
              <span>Upgrade</span>
            </button>

            {/* Mobile Upgrade Button */}
            <button
              onClick={() => setShowPaymentModal(true)}
              className="md:hidden p-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-full hover:from-yellow-500 hover:to-orange-600 transition-all duration-200 shadow-lg"
              aria-label="Upgrade to premium"
            >
              <Crown className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Feedback Button - floating on mobile */}
      <button
        onClick={() => setShowFeedbackModal(true)}
        className="md:hidden fixed bottom-20 right-4 bg-brand-primary text-white p-3 rounded-full shadow-lg hover:bg-pink-600 transition-colors z-40"
        aria-label="Give feedback"
      >
        <MessageSquare className="h-5 w-5" />
      </button>

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
      />
      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
      />
    </>
  );
};

export default Navigation;
