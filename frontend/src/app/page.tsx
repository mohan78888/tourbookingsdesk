"use client";

import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import AppLayout from '../components/layout/AppLayout';
import FlightsPage from '../components/FlightsPage';

const AIAssistant = dynamic(() => import('../components/AIAssistant'), { ssr: false });

export default function Home() {
  return (
    <AppLayout activeView="flights">
      <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-slate-950" />}>
        <FlightsPage />
      </Suspense>
      <AIAssistant />
    </AppLayout>
  );
}
