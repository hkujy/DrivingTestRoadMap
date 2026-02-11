
import React from 'react';
import { DrivingRoute } from '../types';
import MapView from './MapView';

interface RouteDetailProps {
  route: DrivingRoute;
}

const RouteDetail: React.FC<RouteDetailProps> = ({ route }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
      {/* Screen Header */}
      <div className="p-6 bg-slate-900 text-white flex justify-between items-center no-print">
        <div>
          <h2 className="text-3xl font-black">Route {route.routeNumber}</h2>
          <p className="text-slate-400 text-sm mt-1 uppercase tracking-widest font-bold">{route.testCentreName} CENTRE</p>
        </div>
        <div className="hidden sm:block">
           <span className="px-3 py-1 bg-emerald-500 text-white rounded-full text-xs font-black border border-emerald-400">
            ROAD-VERIFIED
           </span>
        </div>
      </div>

      {/* Screen Steps */}
      <div className="flex-1 overflow-y-auto p-6 no-print">
        <div className="space-y-4">
          {route.steps.map((step, idx) => (
            <div 
              key={idx} 
              className={`flex gap-4 group p-4 rounded-xl transition-all border ${
                step.isRoundabout 
                ? 'bg-amber-50 border-amber-200 shadow-sm' 
                : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-100'
              }`}
            >
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shrink-0 shadow-sm ${
                  idx === 0 ? 'bg-emerald-600 text-white' : 
                  idx === route.steps.length - 1 ? 'bg-red-500 text-white' : 
                  step.isRoundabout ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  {step.isRoundabout ? 'R' : idx + 1}
                </div>
                {idx < route.steps.length - 1 && (
                  <div className={`w-0.5 flex-1 my-1 ${step.isRoundabout ? 'bg-amber-200' : 'bg-slate-100'}`} />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800 leading-tight text-lg">
                    {step.road || "Unnamed Road"}
                  </h3>
                  {step.isRoundabout && (
                    <span className="text-[10px] bg-amber-200 text-amber-800 px-2 py-0.5 rounded font-black uppercase shrink-0">
                      Roundabout
                    </span>
                  )}
                </div>
                <p className={`font-medium text-sm mt-1 ${step.isRoundabout ? 'text-amber-700' : 'text-emerald-600'}`}>
                  {step.direction}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Print Only Version */}
      <div className="print-only p-8 bg-white min-h-screen">
        <div className="flex justify-between items-center border-b-8 border-slate-900 pb-6 mb-8">
          <div>
            <h1 className="text-6xl font-black uppercase text-slate-900 tracking-tighter">ROUTE {route.routeNumber}</h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="bg-slate-900 text-white px-3 py-1 text-sm font-black rounded uppercase">DVSA Official Path</span>
              <p className="text-xl text-slate-600 font-bold uppercase">{route.testCentreName}</p>
            </div>
          </div>
          <div className="text-right border-l-2 border-slate-200 pl-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Generated Study Guide</p>
            <p className="text-lg font-bold text-slate-800">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        {/* Print Map - Explicitly using Detailed MapView */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-3xl font-black text-slate-900 uppercase">Detailed Route Map</h2>
            <div className="flex gap-4 text-xs font-bold">
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-amber-500 rounded-full" /> Roundabout</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-emerald-600 rounded-full" /> Start/End</span>
            </div>
          </div>
          <MapView route={route} isPrint={true} />
        </div>

        {/* Print Table */}
        <h2 className="text-3xl font-black mb-6 text-slate-900 uppercase">Preparation Checklist</h2>
        <div className="border-4 border-slate-900 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900">
                <th className="py-4 px-6 w-16 text-xs font-black text-white uppercase text-center">Step</th>
                <th className="py-4 px-6 text-xs font-black text-white uppercase">Road / Location</th>
                <th className="py-4 px-6 text-xs font-black text-white uppercase">Instruction</th>
                <th className="py-4 px-6 w-32 text-xs font-black text-white uppercase text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {route.steps.map((step, idx) => (
                <tr key={idx} className={`border-b-2 border-slate-100 h-24 ${step.isRoundabout ? 'bg-amber-50/50' : ''}`}>
                  <td className="px-6 text-center">
                    <span className={`inline-flex w-10 h-10 items-center justify-center rounded-full font-black text-lg ${
                      step.isRoundabout ? 'bg-amber-500 text-white' : 'bg-slate-900 text-white'
                    }`}>
                      {step.isRoundabout ? 'R' : idx + 1}
                    </span>
                  </td>
                  <td className="px-6">
                    <span className="font-black text-slate-900 block text-xl">{step.road}</span>
                  </td>
                  <td className="px-6">
                    <span className={`font-bold text-lg uppercase ${step.isRoundabout ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {step.direction}
                    </span>
                  </td>
                  <td className="px-6 text-center">
                     <div className="w-10 h-10 border-4 border-slate-900 rounded-xl mx-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12 flex justify-between items-center text-[10px] font-bold text-slate-400 border-t-2 border-slate-100 pt-8 uppercase tracking-widest">
          <p>© Driving Route Master - practice guide only</p>
          <p>Scan for digital version</p>
        </div>
      </div>
    </div>
  );
};

export default RouteDetail;
