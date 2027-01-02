"use client";

import React, { Suspense } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import RatingReportForm from '@/components/RatingReportForm';

const WorkerReviewPageContent = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const params = useParams();

  const businessId = searchParams.get('businessId') || (params?.id as string) || "";

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">{t('rating_report.title')}</h2>
          <p className="text-gray-500 mt-2">{t('rating_report.subtitle')}</p>
        </div>

        <RatingReportForm businessId={businessId} />
      </div>
    </div>
  );
};

const WorkerReviewPage = () => (
  <Suspense
    fallback={
      <div className="grid min-h-screen place-items-center text-sm text-slate-500">
        Loading…
      </div>
    }
  >
    <WorkerReviewPageContent />
  </Suspense>
);

export default WorkerReviewPage;
