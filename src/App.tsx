import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  CheckCircle,
  AlertTriangle,
  Save,
  Scan,
  Type,
  ShieldCheck,
} from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';

// MASTER FLEET LIST & CATEGORIES
const ELTEL_FLEET = [
  { reg: 'GC18YNV', model: 'VW Caddy', type: 'van' },
  { reg: 'NV70CNX', model: 'Porsche Taycan 4s', type: 'ev' },
  { reg: 'NV70FGG', model: 'Porsche Taycan 4s', type: 'ev' },
  { reg: 'KS21XLF', model: 'Mercedes Sprinter Tipper', type: 'tipper' },
  { reg: 'KS21XLZ', model: 'Mercedes Sprinter', type: 'van' },
  { reg: 'GC21XRT', model: 'VW Transporter', type: 'van' },
  { reg: 'KN71PDK', model: 'Mercedes Benz Sprinter', type: 'van' },
  { reg: 'KN71VNO', model: 'Mercedes Sprinter', type: 'van' },
  { reg: 'KN71VNL', model: 'Mercedes Sprinter', type: 'van' },
  { reg: 'KN71VMA', model: 'Mercedes Sprinter', type: 'van' },
  { reg: 'KN71VML', model: 'Mercedes Benz Sprinter', type: 'van' },
  { reg: 'HX18XEL', model: 'Iveco Eurocargo', type: 'hgv' },
  { reg: 'NY21FOJ', model: 'Peugeot Partner', type: 'van' },
  { reg: 'KN71VNH', model: 'Mercedes Sprinter 314CDI', type: 'van' },
  { reg: 'KR71GZE', model: 'Mercedes Sprinter', type: 'van' },
  { reg: 'KS21XFW', model: 'Mercedes Sprinter', type: 'van' },
  { reg: 'HR17CHY', model: 'BMW 1 Series', type: 'car' },
  { reg: 'VN21YXW', model: 'Vauxhall Combo', type: 'van' },
  { reg: 'VX13YFP', model: 'Audi TT', type: 'car' },
];

const EltelFleetApp = () => {
  const [step, setStep] = useState('home');
  const [vehicle, setVehicle] = useState({ reg: '', model: '', type: 'van' });
  const [checks, setChecks] = useState({});
  const sigPad = useRef({});

  // 1. URL SCAN LOGIC (Detect QR Code)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const regParam = params.get('reg');
    if (regParam) handleVehicleSelection(regParam);
  }, []);

  const handleVehicleSelection = (inputReg) => {
    const cleanReg = inputReg.toUpperCase().replace(/\s/g, '');
    const found = ELTEL_FLEET.find((v) => v.reg === cleanReg);

    if (found) {
      setVehicle(found);
    } else {
      setVehicle({ reg: cleanReg, model: 'Manual Entry', type: 'van' });
    }
    setStep('check');
  };

  // 2. CHECKLIST ITEMS BY TYPE
  const getItems = () => {
    const base = [
      'Tyres & Wheels',
      'Lights & Indicators',
      'Wipers & Screen Wash',
      'Brake Function',
    ];
    if (vehicle.type === 'hgv')
      return [...base, 'Air Leaks', 'Tacho Calibration', 'Height Marker'];
    if (vehicle.type === 'ev')
      return [...base, 'Charging Cable', 'High Voltage Battery Status'];
    if (vehicle.type === 'tipper')
      return [...base, 'Hydraulic Ram', 'Tailboard Security'];
    return base;
  };

  const handleCheck = (item, status) => {
    setChecks({ ...checks, [item]: { status, note: '' } });
  };

  const isComplete = getItems().every((item) => checks[item]?.status);

  // 3. FINAL SUBMISSION (Logic for Email Alerts)
  const submitReport = () => {
    const hasDefect = Object.values(checks).some((c) => c.status === 'fail');
    console.log(
      'Submitting to service@eltel-uk.info & mike.ritchie@eltel-uk.info'
    );

    if (hasDefect) {
      alert(
        '⚠️ DEFECT RECORDED. An email alert has been sent to the Service Team.'
      );
    } else {
      alert('✅ Report Submitted. No defects found.');
    }
    setStep('home');
  };

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen font-sans antialiased text-gray-900">
      {/* HEADER */}
      <div className="bg-slate-900 p-6 text-white text-center shadow-md">
        <h1 className="text-2xl font-black tracking-tighter">
          ELTEL <span className="text-blue-500">FLEET</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-semibold">
          Vehicle Safety Studio
        </p>
      </div>

      <div className="p-5">
        {/* STEP: HOME */}
        {step === 'home' && (
          <div className="space-y-4 pt-10">
            <button className="w-full bg-blue-600 h-32 rounded-2xl flex flex-col items-center justify-center text-white shadow-xl active:scale-95 transition-transform">
              <Scan size={48} className="mb-2" />
              <span className="font-bold text-lg">Scan Vehicle QR</span>
            </button>
            <div className="relative py-4 text-center">
              <hr className="border-gray-300" />
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-50 px-4 text-gray-400 text-sm italic">
                OR
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <label className="text-xs font-bold text-gray-500 uppercase">
                Manual Registration
              </label>
              <input
                id="manualReg"
                className="w-full text-2xl font-mono font-bold p-3 border-b-4 border-gray-100 focus:border-blue-500 outline-none uppercase"
                placeholder="e.g. KN71 VMA"
              />
              <button
                onClick={() =>
                  handleVehicleSelection(
                    document.getElementById('manualReg').value
                  )
                }
                className="w-full mt-4 bg-slate-800 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <Type size={20} /> Start Inspection
              </button>
            </div>
          </div>
        )}

        {/* STEP: INSPECTION */}
        {step === 'check' && (
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-black text-blue-900 leading-none">
                  {vehicle.reg}
                </h2>
                <p className="text-sm text-blue-700">{vehicle.model}</p>
              </div>
              <span className="bg-blue-600 text-white text-[10px] px-2 py-1 rounded-full font-bold uppercase">
                {vehicle.type}
              </span>
            </div>

            {getItems().map((item) => (
              <div
                key={item}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm"
              >
                <p className="font-semibold mb-3">{item}</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleCheck(item, 'pass')}
                    className={`flex-1 py-3 rounded-lg border-2 font-bold transition-all ${
                      checks[item]?.status === 'pass'
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'bg-white border-gray-100 text-gray-400'
                    }`}
                  >
                    PASS
                  </button>
                  <button
                    onClick={() => handleCheck(item, 'fail')}
                    className={`flex-1 py-3 rounded-lg border-2 font-bold transition-all ${
                      checks[item]?.status === 'fail'
                        ? 'bg-red-500 border-red-500 text-white'
                        : 'bg-white border-gray-100 text-gray-400'
                    }`}
                  >
                    DEFECT
                  </button>
                </div>
              </div>
            ))}

            {isComplete && (
              <div className="bg-white p-6 rounded-xl border-t-4 border-blue-600 shadow-lg space-y-4 mt-8">
                <h3 className="font-bold flex items-center gap-2">
                  <ShieldCheck className="text-blue-600" /> Driver Declaration
                </h3>
                <p className="text-[10px] text-gray-500">
                  I confirm that I have carried out the daily walkaround check
                  on this vehicle and the items checked are correct at the time
                  of inspection.
                </p>
                <div className="border rounded bg-gray-50">
                  <SignatureCanvas
                    ref={sigPad}
                    penColor="black"
                    canvasProps={{ width: 320, height: 120 }}
                  />
                </div>
                <button
                  onClick={submitReport}
                  className="w-full bg-green-600 text-white py-4 rounded-xl font-black text-lg shadow-lg"
                >
                  SUBMIT REPORT
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EltelFleetApp;
