import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, ShieldCheck, Bed, CreditCard, Key } from 'lucide-react';
import { checkInMockData } from '../../../mock/checkInData';

const steps = [
  { id: 1, name: 'Verification', icon: ShieldCheck },
  { id: 2, name: 'Room Assignment', icon: Bed },
  { id: 3, name: 'Payment & Auth', icon: CreditCard },
  { id: 4, name: 'Keys & Complete', icon: Key },
];

export default function CheckInFlow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  
  const arrival = checkInMockData.todaysArrivals.find(a => a.id === id) || checkInMockData.todaysArrivals[0];

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
    else navigate('/front-desk/room-rack'); // Redirect to room rack after completion
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <Link to="/check-in" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-600 mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Arrivals
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Check-In: {arrival.guestName}</h1>
        <p className="text-sm text-slate-500 mt-1">Reservation {arrival.id} • {arrival.checkIn} to {arrival.checkOut}</p>
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-lg shadow-card border border-slate-200 p-4">
        <nav aria-label="Progress">
          <ol role="list" className="flex items-center justify-between w-full">
            {steps.map((step, stepIdx) => (
              <li key={step.name} className={`relative flex flex-col items-center flex-1 ${stepIdx !== steps.length - 1 ? 'border-t-2 border-slate-200' : ''} ${step.id < currentStep ? 'border-brand-600' : ''}`}>
                <div className={`absolute -top-3.5 flex items-center justify-center w-7 h-7 rounded-full border-2 ${
                  step.id < currentStep ? 'bg-brand-600 border-brand-600 text-white' : 
                  step.id === currentStep ? 'bg-white border-brand-600 text-brand-600' : 
                  'bg-white border-slate-300 text-slate-300'
                }`}>
                  {step.id < currentStep ? <CheckCircle className="w-4 h-4" /> : <step.icon className="w-3.5 h-3.5" />}
                </div>
                <span className={`mt-4 text-xs font-medium ${step.id <= currentStep ? 'text-brand-600' : 'text-slate-500'}`}>
                  {step.name}
                </span>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Wizard Content Area */}
      <div className="bg-white rounded-lg shadow-card border border-slate-200 p-6 min-h-[350px]">
        
        {/* Step 1: Verification */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Guest Verification</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="flex items-start p-4 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer">
                  <input type="checkbox" className="mt-1 h-4 w-4 text-brand-600 border-slate-300 rounded" />
                  <div className="ml-3 text-sm">
                    <span className="font-medium text-slate-900 block">ID Verified</span>
                    <span className="text-slate-500 block">Passport or Driver's License matches name.</span>
                  </div>
                </label>
                <label className="flex items-start p-4 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer">
                  <input type="checkbox" className="mt-1 h-4 w-4 text-brand-600 border-slate-300 rounded" />
                  <div className="ml-3 text-sm">
                    <span className="font-medium text-slate-900 block">Registration Card Signed</span>
                    <span className="text-slate-500 block">Digital or physical signature captured.</span>
                  </div>
                </label>
              </div>
              <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
                <p className="text-sm font-semibold text-slate-900 mb-2">Notes & Alerts</p>
                <p className="text-sm text-slate-600">{arrival.notes || 'No alerts for this reservation.'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Room Assignment */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Room Assignment</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-slate-700 mb-1">Booked Type</p>
                <p className="text-base font-bold text-slate-900 mb-4">{arrival.roomType}</p>
                
                <label className="block text-sm font-medium text-slate-700 mb-1">Assign Specific Room</label>
                <select className="w-full border border-slate-300 rounded-md p-2 focus:ring-brand-500" defaultValue={arrival.assignedRoom || ""}>
                  <option value="" disabled>Select a clean room...</option>
                  <option value="101">Room 101 (Clean & Inspected)</option>
                  <option value="105">Room 105 (Clean)</option>
                </select>
              </div>
              <div className="bg-blue-50 p-4 rounded-md border border-blue-100 flex items-start">
                <Bed className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-semibold mb-1">Available Inventory</p>
                  <p>There are 4 clean rooms matching the {arrival.roomType} category available for early check-in.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Payment */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Payment & Incidentals Authorization</h3>
            <div className="bg-slate-50 p-4 rounded-md flex justify-between items-center border border-slate-200 mb-6">
              <div>
                <p className="text-sm text-slate-500">Balance Due</p>
                <p className="text-2xl font-bold text-slate-900">${arrival.balanceDue.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500">Incidentals Hold</p>
                <p className="text-lg font-medium text-slate-700">$150.00</p>
              </div>
            </div>
            
            <div className="flex space-x-4">
              <button className="flex-1 py-3 border-2 border-brand-600 rounded-md text-brand-700 font-bold bg-brand-50 hover:bg-brand-100 transition-colors">
                Swipe / Insert Card
              </button>
              <button className="flex-1 py-3 border border-slate-300 rounded-md text-slate-700 font-medium hover:bg-slate-50 transition-colors">
                Manual Entry
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Complete */}
        {currentStep === 4 && (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">Check-In Successful</h3>
            <p className="text-slate-600">Guest has been checked into Room {arrival.assignedRoom || '101'}.</p>
            <div className="pt-6">
              <button className="px-6 py-2 border border-slate-300 rounded-md text-slate-700 font-medium hover:bg-slate-50 mr-3">
                Print Registration Card
              </button>
              <button className="px-6 py-2 bg-brand-600 rounded-md text-white font-medium hover:bg-brand-700">
                Issue Digital Key
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Footer Controls */}
      <div className="flex justify-between items-center pt-4 border-t border-slate-200">
        <button 
          onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
          disabled={currentStep === 1}
          className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50"
        >
          Previous Step
        </button>
        <button 
          onClick={handleNext}
          className="px-6 py-2 bg-brand-600 rounded-md text-sm font-bold text-white hover:bg-brand-700"
        >
          {currentStep === 4 ? 'Complete & Close' : 'Next Step'}
        </button>
      </div>

    </div>
  );
}
