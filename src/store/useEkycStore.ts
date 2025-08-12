import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface EkycState {
  sessionId: string | null;
  currentStep: number;
  docKey: string | null;
  selfieKey: string | null;
  liveKey: string | null;
  documentType: string | null;
  isCompleted: boolean;
}

export interface EkycActions {
  setSession: (sessionId: string) => void;
  setCurrentStep: (step: number) => void;
  setDocKey: (key: string) => void;
  setSelfieKey: (key: string) => void;
  setLiveKey: (key: string) => void;
  setDocumentType: (type: string) => void;
  nextStep: () => void;
  previousStep: () => void;
  reset: () => void;
  markCompleted: () => void;
}

const initialState: EkycState = {
  sessionId: null,
  currentStep: 0,
  docKey: null,
  selfieKey: null,
  liveKey: null,
  documentType: null,
  isCompleted: false,
};

export const useEkycStore = create<EkycState & EkycActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setSession: (sessionId: string) =>
        set({ sessionId, currentStep: 0, isCompleted: false }),

      setCurrentStep: (currentStep: number) =>
        set({ currentStep }),

      setDocKey: (docKey: string) =>
        set({ docKey }),

      setSelfieKey: (selfieKey: string) =>
        set({ selfieKey }),

      setLiveKey: (liveKey: string) =>
        set({ liveKey }),

      setDocumentType: (documentType: string) =>
        set({ documentType }),

      nextStep: () => {
        const { currentStep } = get();
        if (currentStep < 3) {
          set({ currentStep: currentStep + 1 });
        }
      },

      previousStep: () => {
        const { currentStep } = get();
        if (currentStep > 0) {
          set({ currentStep: currentStep - 1 });
        }
      },

      reset: () => set(initialState),

      markCompleted: () => set({ isCompleted: true }),
    }),
    {
      name: 'ekyc-storage',
      partialize: (state) => ({
        sessionId: state.sessionId,
        currentStep: state.currentStep,
        docKey: state.docKey,
        selfieKey: state.selfieKey,
        liveKey: state.liveKey,
        documentType: state.documentType,
        isCompleted: state.isCompleted,
      }),
    }
  )
);

export const useEkycSession = () => useEkycStore((state) => state.sessionId);
export const useEkycCurrentStep = () => useEkycStore((state) => state.currentStep);
export const useEkycDocKey = () => useEkycStore((state) => state.docKey);
export const useEkycSelfieKey = () => useEkycStore((state) => state.selfieKey);
export const useEkycLiveKey = () => useEkycStore((state) => state.liveKey);
export const useEkycDocumentType = () => useEkycStore((state) => state.documentType);
export const useEkycIsCompleted = () => useEkycStore((state) => state.isCompleted);
