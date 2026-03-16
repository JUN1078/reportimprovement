import { useReducer, useCallback } from 'react';
import { DEFAULT_BAND_CFG } from '@/data/game-config';
import { processFiles } from '@/lib/data-processor';
import { processPersonalityFile } from '@/lib/personality-processor';

const initialState = {
  // UI
  view: 'upload',       // 'upload' | 'results'
  reportMode: 'individual',
  reportType: 'cognitive',
  selectedParticipant: null,
  darkMode: localStorage.getItem('darkMode') === 'true',

  // Data
  files: {},              // gameKey -> File
  data: null,             // processed cognitive/neuro data
  personalityFile: null,
  personalityData: null,

  // Settings
  reportLang: 'id',
  bandCfg: { ...DEFAULT_BAND_CFG },
  manifestThreshold: 50,
  cutoff: {
    cogMin: 0,
    neuroMin: 0,
    logic: 'AND',
    domainMins: {},
    domainManifest: {},
  },
  analyzeFlags: { cognitive: true, neuro: true, personality: true },

  // Status
  processing: false,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_FILES': {
      const newFiles = { ...state.files };
      let newPersonalityFile = state.personalityFile;

      for (const [key, file] of Object.entries(action.payload)) {
        if (key === 'personality') {
          newPersonalityFile = file;
        } else {
          newFiles[key] = file;
        }
      }
      return { ...state, files: newFiles, personalityFile: newPersonalityFile, error: null };
    }

    case 'REMOVE_FILE': {
      const key = action.payload;
      if (key === 'personality') {
        return { ...state, personalityFile: null };
      }
      const newFiles = { ...state.files };
      delete newFiles[key];
      return { ...state, files: newFiles };
    }

    case 'SET_PROCESSING':
      return { ...state, processing: action.payload, error: null };

    case 'SET_DATA':
      return {
        ...state,
        data: action.payload.data,
        personalityData: action.payload.personalityData ?? state.personalityData,
        processing: false,
        view: 'results',
        selectedParticipant: action.payload.firstParticipant || state.selectedParticipant,
      };

    case 'SET_ERROR':
      return { ...state, error: action.payload, processing: false };

    case 'SET_VIEW':
      return { ...state, view: action.payload };

    case 'SET_REPORT_TYPE':
      return { ...state, reportType: action.payload };

    case 'SET_REPORT_MODE':
      return { ...state, reportMode: action.payload };

    case 'SET_SELECTED_PARTICIPANT':
      return { ...state, selectedParticipant: action.payload };

    case 'SET_DARK_MODE':
      localStorage.setItem('darkMode', action.payload);
      return { ...state, darkMode: action.payload };

    case 'SET_REPORT_LANG':
      return { ...state, reportLang: action.payload };

    case 'SET_BAND_CFG':
      return { ...state, bandCfg: action.payload };

    case 'SET_MANIFEST_THRESHOLD':
      return { ...state, manifestThreshold: action.payload };

    case 'SET_CUTOFF':
      return { ...state, cutoff: action.payload };

    case 'SET_ANALYZE_FLAGS':
      return { ...state, analyzeFlags: action.payload };

    default:
      return state;
  }
}

function isPersonalityFile(file) {
  const name = file.name.toLowerCase();
  return name.includes('personality') || name.includes('scoring personality');
}

function getGameKey(filename) {
  const match = filename.match(/raw_scores_(\w+?)_\d/);
  return match ? match[1] : null;
}

export function useAppState() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const addFiles = useCallback((fileList) => {
    const payload = {};
    for (const file of fileList) {
      if (!file.name.endsWith('.xlsx')) continue;

      if (isPersonalityFile(file)) {
        payload.personality = file;
      } else {
        const key = getGameKey(file.name);
        if (key) {
          payload[key] = file;
        } else {
          console.warn(`Unknown file: ${file.name}`);
        }
      }
    }
    if (Object.keys(payload).length > 0) {
      dispatch({ type: 'ADD_FILES', payload });
    }
  }, []);

  const removeFile = useCallback((key) => {
    dispatch({ type: 'REMOVE_FILE', payload: key });
  }, []);

  const process = useCallback(async () => {
    dispatch({ type: 'SET_PROCESSING', payload: true });

    try {
      let data = null;
      let personalityData = null;
      let firstParticipant = null;

      // Process cognitive/neuro files
      if (Object.keys(state.files).length > 0) {
        data = await processFiles(state.files);
        const ids = Object.keys(data.participants);
        if (ids.length > 0) firstParticipant = ids[0];
      }

      // Process personality file
      if (state.personalityFile && state.analyzeFlags.personality) {
        personalityData = await processPersonalityFile(state.personalityFile);
        if (!firstParticipant && personalityData.participantList.length > 0) {
          firstParticipant = personalityData.participantList[0].id;
        }
      }

      if (!data && !personalityData) {
        throw new Error('No valid data to process. Please upload XLSX files.');
      }

      dispatch({ type: 'SET_DATA', payload: { data, personalityData, firstParticipant } });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
    }
  }, [state.files, state.personalityFile, state.analyzeFlags]);

  const canProcess = Object.keys(state.files).length > 0 || state.personalityFile !== null;

  return {
    ...state,
    dispatch,
    addFiles,
    removeFile,
    process,
    canProcess,
    setView: (v) => dispatch({ type: 'SET_VIEW', payload: v }),
    setReportType: (v) => dispatch({ type: 'SET_REPORT_TYPE', payload: v }),
    setReportMode: (v) => dispatch({ type: 'SET_REPORT_MODE', payload: v }),
    setSelectedParticipant: (v) => dispatch({ type: 'SET_SELECTED_PARTICIPANT', payload: v }),
    setDarkMode: (v) => dispatch({ type: 'SET_DARK_MODE', payload: v }),
    setReportLang: (v) => dispatch({ type: 'SET_REPORT_LANG', payload: v }),
    setBandCfg: (v) => dispatch({ type: 'SET_BAND_CFG', payload: v }),
    setManifestThreshold: (v) => dispatch({ type: 'SET_MANIFEST_THRESHOLD', payload: v }),
    setCutoff: (v) => dispatch({ type: 'SET_CUTOFF', payload: v }),
    setAnalyzeFlags: (v) => dispatch({ type: 'SET_ANALYZE_FLAGS', payload: v }),
  };
}
