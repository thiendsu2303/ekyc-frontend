import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient, StatusResponse } from '@/lib/apiClient';

interface UsePollingStatusOptions {
  sessionId: string;
  enabled?: boolean;
  interval?: number;
  onStatusChange?: (status: StatusResponse) => void;
}

export function usePollingStatus({
  sessionId,
  enabled = true,
  interval = 5000,
  onStatusChange,
}: UsePollingStatusOptions) {
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout>();

  const {
    data: status,
    error,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['ekyc-status', sessionId],
    queryFn: () => apiClient.getStatus(sessionId),
    enabled: enabled && !!sessionId,
    refetchInterval: isPolling ? interval : false,
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (enabled && sessionId && !isPolling) {
      setIsPolling(true);
    }

    if (!enabled || !sessionId) {
      setIsPolling(false);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, sessionId, isPolling]);

  useEffect(() => {
    if (status?.data && onStatusChange) {
      onStatusChange(status.data);
    }
  }, [status, onStatusChange]);

  const startPolling = () => {
    setIsPolling(true);
  };

  const stopPolling = () => {
    setIsPolling(false);
  };

  const isFinalStatus = status?.data?.status === 'APPROVED' || status?.data?.status === 'REJECTED';

  return {
    status: status?.data,
    error: status?.error || error?.message,
    isLoading,
    isPolling,
    isFinalStatus,
    startPolling,
    stopPolling,
    refetch,
  };
}
