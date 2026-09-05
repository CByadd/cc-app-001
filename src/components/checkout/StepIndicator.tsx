"use client";

import React from 'react';
import { motion } from 'framer-motion';

const steps = [
  { id: 1, name: "Details" },
  { id: 2, name: "Address" },
  { id: 3, name: "Payment" }
];

const StepIndicator = ({ currentStep }: { currentStep: number }) => {
  return (
    <div className="flex justify-between items-center max-w-md mx-auto mb-10 sm:mb-16 relative px-2">
      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-beige-dark -translate-y-1/2 -z-10" />
      
      {steps.map((step) => (
        <div key={step.id} className="flex flex-col items-center gap-3">
          <motion.div
            animate={{
              backgroundColor: currentStep >= step.id ? "var(--primary)" : "white",
              borderColor: currentStep >= step.id ? "var(--primary)" : "var(--beige-dark)",
              scale: currentStep === step.id ? 1.2 : 1
            }}
            className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs tracking-widest font-medium transition-colors duration-500 ${
              currentStep >= step.id ? "text-white" : "text-gray-400"
            }`}
          >
            {step.id}
          </motion.div>
          <span className={`text-[8px] sm:text-[10px] tracking-[0.15em] sm:tracking-[0.2em] font-medium transition-colors duration-500 ${
            currentStep >= step.id ? "text-foreground" : "text-gray-400"
          }`}>
            {step.name}
          </span>
        </div>
      ))}
    </div>
  );
};

export default StepIndicator;
