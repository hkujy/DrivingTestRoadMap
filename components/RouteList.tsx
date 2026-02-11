
import React from 'react';
import { DrivingRoute } from '../types';

interface RouteListProps {
  routes: DrivingRoute[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

const RouteList: React.FC<RouteListProps> = ({ routes, selectedIndex, onSelect }) => {
  return (
    <div className="space-y-4 no-print">
      <h2 className="text-lg font-semibold text-slate-700 px-1">Identified Routes ({routes.length})</h2>
      <div className="grid gap-3">
        {routes.map((route, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(idx)}
            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 group ${
              selectedIndex === idx 
                ? 'bg-emerald-50 border-emerald-200 ring-2 ring-emerald-500 ring-offset-2' 
                : 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 block mb-1">Route</span>
                <span className="text-2xl font-black text-slate-800">{route.routeNumber}</span>
              </div>
              <div className={`p-2 rounded-full ${selectedIndex === idx ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-500'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              {route.steps.length} turns identified in this sequence.
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default RouteList;
