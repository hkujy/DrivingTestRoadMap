
import React, { useState, useCallback } from 'react';
import { DrivingRoute, AppState, FilePayload } from './types';
import { extractRoutesFromFiles } from './geminiService';
import Header from './components/Header';
import RouteList from './components/RouteList';
import RouteDetail from './components/RouteDetail';
import Scanner from './components/Scanner';
import MapView from './components/MapView';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    routes: [],
    isProcessing: false,
    selectedRouteIndex: null,
    error: null,
  });

  const handleFilesSelected = useCallback(async (files: FilePayload[]) => {
    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    try {
      const extractedRoutes = await extractRoutesFromFiles(files);
      setState(prev => ({
        ...prev,
        routes: [...prev.routes, ...extractedRoutes],
        isProcessing: false,
        selectedRouteIndex: prev.selectedRouteIndex === null ? prev.routes.length : prev.selectedRouteIndex
      }));
    } catch (err) {
      console.error(err);
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: "Failed to process files. Please ensure they contain legible route tables."
      }));
    }
  }, []);

  const selectRoute = (index: number) => {
    setState(prev => ({ ...prev, selectedRouteIndex: index }));
  };

  const selectedRoute = state.selectedRouteIndex !== null ? state.routes[state.selectedRouteIndex] : null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {state.error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3 no-print">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm font-medium">{state.error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-8 no-print">
            <Scanner 
              onFilesSelected={handleFilesSelected} 
              isProcessing={state.isProcessing} 
            />
            
            {state.routes.length > 0 && (
              <RouteList 
                routes={state.routes} 
                selectedIndex={state.selectedRouteIndex} 
                onSelect={selectRoute} 
              />
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-8 h-full">
            {selectedRoute ? (
              <div className="flex flex-col gap-6 h-full">
                <div className="h-[500px] no-print">
                  <MapView route={selectedRoute} />
                </div>
                <div className="flex-1">
                  <RouteDetail route={selectedRoute} />
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center h-[500px] flex flex-col items-center justify-center no-print">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                   <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-2.223-5.556L3 12l5.778-2.444L11 4l2.222 5.556L19 12l-5.778 2.444L11 20z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">No Route Loaded</h2>
                <p className="text-slate-500 max-w-sm mx-auto">
                  Upload PDF files or images of your local driving test routes to automatically map and print them.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Floating Action for Mobile when routes exist */}
      {state.routes.length > 0 && (
        <div className="fixed bottom-6 right-6 lg:hidden no-print">
          <button 
            onClick={() => window.print()}
            className="w-14 h-14 bg-emerald-600 text-white rounded-full shadow-xl flex items-center justify-center hover:bg-emerald-700 active:scale-95 transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
