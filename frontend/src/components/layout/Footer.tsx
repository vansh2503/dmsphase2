import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t-2 border-gray-300 mt-auto shadow-inner">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <div className="text-sm text-gray-800 font-medium">
            © 2026 Car Dealership Management System. All rights reserved.
          </div>

          {/* Links */}
          <div className="flex gap-6 text-sm">
            <a 
              href="#" 
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
            >
              Privacy Policy
            </a>
            <a 
              href="#" 
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
            >
              Terms of Service
            </a>
            <a 
              href="#" 
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
            >
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
