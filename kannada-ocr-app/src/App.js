import React, { useState, useRef, useEffect } from 'react';

const KannadaOCRPipeline = () => {
  const [file, setFile] = useState(null);
  const [currentStage, setCurrentStage] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [processingMetadata, setProcessingMetadata] = useState(null);
  const [error, setError] = useState(null);
  const [showKannada, setShowKannada] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [processingTime, setProcessingTime] = useState(0);
  const fileInputRef = useRef(null);

  // Update this to match your backend URL
  const API_BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(prefersDark);
  }, []);

  useEffect(() => {
    let interval;
    if (isProcessing) {
      interval = setInterval(() => {
        setProcessingTime(prev => prev + 1);
      }, 1000);
    } else {
      setProcessingTime(0);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  const stages = [
    { 
      name: 'Upload PDF', 
      kannada: 'ಪಿಡಿಎಫ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      description: 'File uploaded successfully'
    },
    { 
      name: 'OCR Processing', 
      kannada: 'ಓಸಿಆರ್ ಪ್ರಕ್ರಿಯೆ',
      description: 'Extracting text from PDF'
    },
    { 
      name: 'AI Enhancement', 
      kannada: 'ಎಐ ಸುಧಾರಣೆ',
      description: 'Gemini AI refinement'
    },
    { 
      name: 'Complete', 
      kannada: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
      description: 'Processing finished'
    }
  ];

  const getTheme = () => {
    if (isDarkMode) {
      return {
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)',
        cardBg: 'rgba(51, 65, 85, 0.9)',
        border: '#64748b',
        heading: '#fbbf24',
        subtext: '#fcd34d',
        mutedText: '#cbd5e1',
        accent: 'linear-gradient(135deg, #d97706 0%, #ea580c 100%)',
        buttonSecondary: '#374151',
        textArea: '#374151',
        success: '#064e3b',
        error: '#7f1d1d',
        uploadBg: '#374151'
      };
    } else {
      return {
        background: 'linear-gradient(135deg, #fef7ed 0%, #fed7aa 50%, #fdba74 100%)',
        cardBg: 'rgba(255, 255, 255, 0.95)',
        border: '#fed7aa',
        heading: '#92400e',
        subtext: '#b45309',
        mutedText: '#d97706',
        accent: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
        buttonSecondary: '#fef3c7',
        textArea: '#fefbf3',
        success: '#ecfdf5',
        error: '#fef2f2',
        uploadBg: '#fef7ed'
      };
    }
  };

  const theme = getTheme();

  // Icon components
  const UploadIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7,10 12,15 17,10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  );

  const FileIcon = () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
    </svg>
  );

  const CheckIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20,6 9,17 4,12"/>
    </svg>
  );

  const ClockIcon = ({ className }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12,6 12,12 16,14"/>
    </svg>
  );

  const SunIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/>
      <line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  );

  const MoonIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  );

  const DownloadIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7,10 12,15 17,10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  );

  const CopyIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>
  );

  const AlertIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  );

  const SparklesIcon = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3l1.09 3.26L16 7.5l-2.91 1.24L12 12l-1.09-3.26L8 7.5l2.91-1.24L12 3z"/>
      <path d="M5 3L6.5 6L9 7.5L6.5 9L5 12l-1.5-3L1 7.5L3.5 6L5 3z"/>
      <path d="M19 10l.5 1.5L21 12.5l-1.5.5L19 15l-.5-1.5L17 12.5l1.5-.5L19 10z"/>
    </svg>
  );

  const BrainIcon = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/>
      <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/>
    </svg>
  );

  const EyeIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );

  const handleFileSelect = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError(null);
      setCurrentStage(0);
      setResults(null);
      setProcessingMetadata(null);
    } else {
      setError('Please select a valid PDF file / ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ PDF ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ');
    }
  };

  const handleStartProcessing = async () => {
    if (!file) return;

    setError(null);
    setIsProcessing(true);
    setCurrentStage(1);

    const formData = new FormData();
    formData.append('pdf', file); // Changed from 'file' to 'pdf' to match your backend

    try {
      setCurrentStage(2);
      
      const response = await fetch(`${API_BASE_URL}/process_pdf`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
        throw new Error(errorData.error || 'Processing failed');
      }
      
      const data = await response.json();
      
      setCurrentStage(3);
      
      // Handle the response based on your backend's success response format
      if (data.success) {
        setResults({
          original: '', // Your backend doesn't seem to return original text
          refined: data.enhanced_text || ''
        });
        
        setProcessingMetadata({
          confidence_score: data.confidence || 0.95,
          corrections_made: data.improvements || [],
          output_file: data.output_file || null,
          statistics: data.statistics || {}
        });
      } else {
        throw new Error(data.error || 'Processing failed');
      }
      
      setCurrentStage(4);
      setIsProcessing(false);
      
    } catch (err) {
      console.error('Processing error:', err);
      setError(`Processing failed: ${err.message}`);
      setIsProcessing(false);
      setCurrentStage(0);
    }
  };

  const downloadAsText = () => {
    if (!results?.refined) return;
    
    const blob = new Blob([results.refined], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kannada_ocr_output_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    if (!results?.refined) return;
    
    try {
      await navigator.clipboard.writeText(results.refined);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      setError('Failed to copy text');
    }
  };

  const resetPipeline = () => {
    setFile(null);
    setCurrentStage(0);
    setIsProcessing(false);
    setResults(null);
    setProcessingMetadata(null);
    setError(null);
    setCopySuccess(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const containerStyle = {
    minHeight: '100vh',
    background: theme.background,
    fontFamily: 'system-ui, -apple-system, sans-serif',
    padding: '20px'
  };

  const cardStyle = {
    background: theme.cardBg,
    borderRadius: '20px',
    boxShadow: isDarkMode 
      ? '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)' 
      : '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    border: `1px solid ${theme.border}`,
    padding: '32px',
    backdropFilter: 'blur(10px)',
    marginBottom: '24px'
  };

  const buttonPrimaryStyle = {
    background: theme.accent,
    color: 'white',
    border: 'none',
    borderRadius: '16px',
    padding: '16px 32px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: isDarkMode 
      ? '0 10px 15px -3px rgba(0, 0, 0, 0.3)' 
      : '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%'
  };

  const buttonSecondaryStyle = {
    background: theme.buttonSecondary,
    color: theme.subtext,
    border: `2px solid ${theme.border}`,
    borderRadius: '16px',
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  };

  const textareaStyle = {
    width: '100%',
    height: '300px',
    background: theme.textArea,
    border: `2px solid ${theme.border}`,
    borderRadius: '16px',
    padding: '20px',
    fontSize: '16px',
    fontFamily: 'Noto Sans Kannada, Nudi, monospace',
    color: theme.heading,
    resize: 'none',
    outline: 'none',
    transition: 'all 0.3s ease',
    lineHeight: '1.6',
    boxSizing: 'border-box'
  };

  return (
    <div style={containerStyle}>
      {/* Background decoration */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 0
      }}>
        <div style={{
          position: 'absolute',
          top: '80px',
          left: '80px',
          width: '300px',
          height: '300px',
          background: isDarkMode ? 'rgba(217, 119, 6, 0.05)' : 'rgba(251, 191, 36, 0.1)',
          borderRadius: '50%',
          filter: 'blur(60px)'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '80px',
          right: '80px',
          width: '400px',
          height: '400px',
          background: isDarkMode ? 'rgba(234, 88, 12, 0.05)' : 'rgba(249, 115, 22, 0.1)',
          borderRadius: '50%',
          filter: 'blur(60px)'
        }}></div>
      </div>

      <div style={{ position: 'relative', zIndex: 10, maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
            <div></div>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '16px' }}>
                <div style={{
                  padding: '12px',
                  background: theme.accent,
                  borderRadius: '16px',
                  boxShadow: isDarkMode 
                    ? '0 10px 15px -3px rgba(0, 0, 0, 0.3)' 
                    : '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                }}>
                  <SparklesIcon />
                </div>
                <h1 style={{
                  fontSize: '48px',
                  fontWeight: '800',
                  color: theme.heading,
                  margin: 0,
                  letterSpacing: '-0.02em'
                }}>
                  {showKannada ? 'ಕನ್ನಡ OCR ಪೈಪ್‌ಲೈನ್' : 'Kannada OCR Pipeline'}
                </h1>
                <div style={{
                  padding: '12px',
                  background: theme.accent,
                  borderRadius: '16px',
                  transform: 'rotate(12deg)',
                  boxShadow: isDarkMode 
                    ? '0 10px 15px -3px rgba(0, 0, 0, 0.3)' 
                    : '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                }}>
                  <BrainIcon />
                </div>
              </div>
              <p style={{
                color: theme.subtext,
                fontSize: '20px',
                marginBottom: '8px',
                fontWeight: '600'
              }}>
                {showKannada ? 'ಪಿಡಿಎಫ್ ನಿಂದ ಕನ್ನಡ ಪಠ್ಯವನ್ನು ಹೊರತೆಗೆಯಿರಿ ಮತ್ತು ಸುಧಾರಿಸಿ' : 'Extract and refine Kannada text from PDFs with AI'}
              </p>
              <p style={{
                color: theme.mutedText,
                fontSize: '14px'
              }}>
                {showKannada ? 'ಆಧುನಿಕ AI ತಂತ್ರಜ್ಞಾನದೊಂದಿಗೆ ನಿರ್ಮಿತ' : 'Powered by advanced AI technology'}
              </p>
            </div>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              style={{
                padding: '16px',
                background: theme.cardBg,
                border: `1px solid ${theme.border}`,
                borderRadius: '16px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: isDarkMode 
                  ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                  : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
          
          <button
            onClick={() => setShowKannada(!showKannada)}
            style={{
              padding: '12px 24px',
              background: theme.buttonSecondary,
              color: theme.subtext,
              border: 'none',
              borderRadius: '24px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              fontWeight: '600',
              boxShadow: isDarkMode 
                ? '0 4px 6px -1px rgba(0, 0, 0, 0.2)' 
                : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
          >
            {showKannada ? 'Switch to English' : 'ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ'}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{
            marginBottom: '24px',
            padding: '16px',
            background: theme.error,
            border: `1px solid ${isDarkMode ? '#dc2626' : '#fca5a5'}`,
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: isDarkMode 
              ? '0 4px 6px -1px rgba(0, 0, 0, 0.2)' 
              : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <AlertIcon />
            <span style={{ fontWeight: '600', color: isDarkMode ? '#fca5a5' : '#dc2626' }}>{error}</span>
          </div>
        )}

        {/* Success Message */}
        {copySuccess && (
          <div style={{
            marginBottom: '24px',
            padding: '16px',
            background: theme.success,
            border: `1px solid ${isDarkMode ? '#059669' : '#a7f3d0'}`,
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: isDarkMode 
              ? '0 4px 6px -1px rgba(0, 0, 0, 0.2)' 
              : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <CheckIcon />
            <span style={{ fontWeight: '600', color: isDarkMode ? '#a7f3d0' : '#059669' }}>
              {showKannada ? 'ಪಠ್ಯವನ್ನು ಕ್ಲಿಪ್‌ಬೋರ್ಡ್‌ಗೆ ನಕಲಿಸಲಾಗಿದೆ!' : 'Text copied to clipboard!'}
            </span>
          </div>
        )}

        {/* Main Content Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
          gap: '32px'
        }}>
          {/* Left Column - Upload and Processing */}
          <div>
            {/* Upload Section */}
            <div style={cardStyle}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '800',
                color: theme.heading,
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{
                  padding: '8px',
                  background: theme.accent,
                  borderRadius: '12px',
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  <UploadIcon />
                </div>
                {showKannada ? 'ಫೈಲ್ ಅಪ್‌ಲೋಡ್' : 'File Upload'}
              </h2>
              
              <div 
                style={{
                  border: `3px dashed ${theme.border}`,
                  borderRadius: '20px',
                  padding: '48px 24px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  background: theme.uploadBg
                }}
                onClick={() => fileInputRef.current?.click()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedFile = e.dataTransfer.files[0];
                  if (droppedFile) {
                    handleFileSelect({ target: { files: [droppedFile] } });
                  }
                }}
                onDragOver={(e) => e.preventDefault()}
              >
                <div style={{ marginBottom: '16px', color: isDarkMode ? '#fbbf24' : '#f59e0b' }}>
                  <FileIcon />
                </div>
                <p style={{
                  color: theme.subtext,
                  marginBottom: '12px',
                  fontWeight: '700',
                  fontSize: '18px'
                }}>
                  {showKannada ? 'ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ PDF ಡ್ರ್ಯಾಗ್ ಮಾಡಿ' : 'Click here or drag PDF file'}
                </p>
                <p style={{
                  fontSize: '14px',
                  color: theme.mutedText,
                  marginBottom: '16px'
                }}>
                  {showKannada ? 'ಕನ್ನಡ ಪಠ್ಯದೊಂದಿಗೆ PDF ಮಾತ್ರ' : 'PDF files with Kannada text only'}
                </p>
                
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".pdf"
                  style={{ display: 'none' }}
                />
              </div>
              
              {file && (
                <div style={{
                  marginTop: '24px',
                  padding: '20px',
                  background: isDarkMode ? 'rgba(51, 65, 85, 0.5)' : 'rgba(254, 243, 199, 0.5)',
                  borderRadius: '16px',
                  border: `1px solid ${theme.border}`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                      padding: '12px',
                      background: theme.accent,
                      borderRadius: '12px'
                    }}>
                      <FileIcon />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ color: theme.heading, fontWeight: '700', fontSize: '18px', margin: 0 }}>{file.name}</p>
                      <p style={{ color: theme.mutedText, fontSize: '14px', margin: 0 }}>
                        {(file.size / 1024 / 1024).toFixed(2)} MB • PDF Document
                      </p>
                    </div>
                    <div style={{
                      padding: '6px 12px',
                      background: theme.success,
                      color: isDarkMode ? '#a7f3d0' : '#059669',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '700'
                    }}>
                      {showKannada ? 'ಸಿದ್ಧ' : 'Ready'}
                    </div>
                  </div>
                </div>
              )}
              
              <div style={{ marginTop: '32px', display: 'flex', gap: '16px' }}>
                <button
                  onClick={handleStartProcessing}
                  disabled={!file || isProcessing}
                  style={{
                    ...buttonPrimaryStyle,
                    opacity: (!file || isProcessing) ? 0.5 : 1,
                    cursor: (!file || isProcessing) ? 'not-allowed' : 'pointer',
                    flex: 2
                  }}
                >
                  {isProcessing ? (
                    <>
                      <ClockIcon className="animate-spin" />
                      {showKannada ? 'ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ...' : 'Processing...'}
                      <span style={{ fontSize: '14px' }}>({formatTime(processingTime)})</span>
                    </>
                  ) : (
                    <>
                      <SparklesIcon />
                      {showKannada ? 'ಪ್ರಕ್ರಿಯೆ ಪ್ರಾರಂಭಿಸಿ' : 'Start AI Processing'}
                    </>
                  )}
                </button>
                
                <button
                  onClick={resetPipeline}
                  disabled={isProcessing}
                  style={{
                    ...buttonSecondaryStyle,
                    opacity: isProcessing ? 0.5 : 1,
                    cursor: isProcessing ? 'not-allowed' : 'pointer',
                    flex: 1
                  }}
                >
                  {showKannada ? 'ಮರುಹೊಂದಿಸಿ' : 'Reset'}
                </button>
              </div>
            </div>

            {/* Progress Section */}
            <div style={cardStyle}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '800',
                color: theme.heading,
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{
                  padding: '8px',
                  background: theme.accent,
                  borderRadius: '12px',
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  <ClockIcon />
                </div>
                {showKannada ? 'ಪ್ರಗತಿ' : 'Progress'}
              </h2>
              
              <div style={{ marginBottom: '32px' }}>
                {stages.map((stage, index) => {
                  const isActive = index === currentStage;
                  const isCompleted = index < currentStage;
                  const isCurrent = index === currentStage && isProcessing;
                  
                  return (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '16px',
                      borderRadius: '12px',
                      marginBottom: '12px',
                      transition: 'all 0.5s ease',
                      background: isActive ? (isDarkMode ? 'rgba(51, 65, 85, 0.5)' : 'rgba(251, 191, 36, 0.1)') : 'transparent'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.5s ease',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)',
                        background: isCompleted 
                          ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                          : isCurrent
                          ? theme.accent
                          : isActive && !isProcessing && currentStage > 0
                          ? theme.accent
                          : isDarkMode ? '#475569' : '#fed7aa'
                      }}>
                        {isCompleted ? (
                          <CheckIcon />
                        ) : isCurrent ? (
                          <ClockIcon className="animate-spin" />
                        ) : (
                          <span style={{ 
                            color: 'white', 
                            fontWeight: '700',
                            fontSize: '18px'
                          }}>{index + 1}</span>
                        )}
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <p style={{
                          fontWeight: '700',
                          fontSize: '18px',
                          color: theme.heading,
                          margin: 0,
                          marginBottom: '4px'
                        }}>
                          {showKannada ? stage.kannada : stage.name}
                        </p>
                        <p style={{
                          fontSize: '14px',
                          color: theme.mutedText,
                          margin: 0,
                          fontWeight: '500'
                        }}>{stage.description}</p>
                      </div>
                      
                      {isCompleted && (
                        <div style={{
                          color: '#10b981',
                          fontWeight: '700',
                          fontSize: '24px'
                        }}>
                          ✓
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div>
                <div style={{
                  width: '100%',
                  background: isDarkMode ? '#475569' : '#fed7aa',
                  borderRadius: '12px',
                  height: '12px',
                  overflow: 'hidden',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  <div 
                    style={{
                      background: 'linear-gradient(90deg, #f59e0b 0%, #ea580c 50%, #dc2626 100%)',
                      height: '12px',
                      borderRadius: '12px',
                      transition: 'all 1s ease-out',
                      width: `${(currentStage / (stages.length - 1)) * 100}%`,
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                  ></div>
                </div>
                <p style={{
                  fontSize: '14px',
                  color: theme.mutedText,
                  marginTop: '8px',
                  textAlign: 'center',
                  fontWeight: '700'
                }}>
                  {Math.round((currentStage / (stages.length - 1)) * 100)}% {showKannada ? 'ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Complete'}
                  {isProcessing && ` • ${formatTime(processingTime)}`}
                </p>
              </div>
            </div>

            {/* Instructions */}
            <div style={cardStyle}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '800',
                color: theme.heading,
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{
                  padding: '8px',
                  background: theme.accent,
                  borderRadius: '12px',
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  <BrainIcon />
                </div>
                {showKannada ? 'ವೈಶಿಷ್ಟ್ಯಗಳು' : 'Features'}
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{
                  padding: '16px',
                  borderRadius: '12px',
                  background: isDarkMode ? 'rgba(59, 130, 246, 0.1)' : 'rgba(147, 197, 253, 0.2)',
                  border: `1px solid ${isDarkMode ? '#3b82f6' : '#93c5fd'}`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <BrainIcon />
                    <h3 style={{ color: theme.heading, fontWeight: '700', margin: 0 }}>
                      {showKannada ? 'AI ಆಧಾರಿತ ಸುಧಾರಣೆ' : 'AI-Powered Enhancement'}
                    </h3>
                  </div>
                  <p style={{ color: theme.mutedText, fontSize: '14px', margin: 0, fontWeight: '500' }}>
                    {showKannada ? 'ಗೂಗಲ್ ಜೆಮಿನಿ AI ಬಳಸಿ ಪಠ್ಯ ಗುಣಮಟ್ಟ ಸುಧಾರಣೆ' : 'Uses Google Gemini AI for superior text quality'}
                  </p>
                </div>
                
                <div style={{
                  padding: '16px',
                  borderRadius: '12px',
                  background: isDarkMode ? 'rgba(16, 185, 129, 0.1)' : 'rgba(167, 243, 208, 0.2)',
                  border: `1px solid ${isDarkMode ? '#10b981' : '#a7f3d0'}`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <EyeIcon />
                    <h3 style={{ color: theme.heading, fontWeight: '700', margin: 0 }}>
                      {showKannada ? 'ಸುಧಾರಿತ OCR' : 'Advanced OCR'}
                    </h3>
                  </div>
                  <p style={{ color: theme.mutedText, fontSize: '14px', margin: 0, fontWeight: '500' }}>
                    {showKannada ? 'ಹಳೆಯ ಮತ್ತು ಕಳಪೆ ಗುಣಮಟ್ಟದ ದಾಖಲೆಗಳಿಗಾಗಿ ಅನುಕೂಲಿಸಲಾಗಿದೆ' : 'Optimized for old and poor-quality documents'}
                  </p>
                </div>
                
                <div style={{
                  padding: '16px',
                  borderRadius: '12px',
                  background: isDarkMode ? 'rgba(168, 85, 247, 0.1)' : 'rgba(196, 181, 253, 0.2)',
                  border: `1px solid ${isDarkMode ? '#a855f7' : '#c4b5fd'}`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <DownloadIcon />
                    <h3 style={{ color: theme.heading, fontWeight: '700', margin: 0 }}>
                      {showKannada ? 'ಎಡಿಟ್ ಮಾಡಬಹುದಾದ ಫಲಿತಾಂಶ' : 'Editable Results'}
                    </h3>
                  </div>
                  <p style={{ color: theme.mutedText, fontSize: '14px', margin: 0, fontWeight: '500' }}>
                    {showKannada ? 'ಫಲಿತಾಂಶವನ್ನು ನೇರವಾಗಿ ಎಡಿಟ್ ಮಾಡಿ ಮತ್ತು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ' : 'Edit results directly and download clean text'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Results */}
          <div>
            {/* Text Preview */}
            {results && (
              <div style={cardStyle}>
                <h2 style={{
                  fontSize: '24px',
                  fontWeight: '800',
                  color: theme.heading,
                  marginBottom: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <div style={{
                    padding: '8px',
                    background: theme.accent,
                    borderRadius: '12px',
                    boxShadow: isDarkMode 
                      ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                      : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}>
                    <EyeIcon />
                  </div>
                  {showKannada ? 'ಎಡಿಟ್ ಮಾಡಬಹುದಾದ ಪಠ್ಯ' : 'Editable Text'}
                </h2>
                
                <div>
                  <h3 style={{
                    fontWeight: '700',
                    color: theme.subtext,
                    marginBottom: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '16px'
                  }}>
                    <div style={{
                      width: '12px',
                      height: '12px',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      borderRadius: '50%',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}></div>
                    {showKannada ? 'ಸುಧಾರಿತ ಪಠ್ಯ (ಎಡಿಟ್ ಮಾಡಬಹುದು)' : 'Enhanced Text (Editable)'}
                  </h3>
                  <textarea
                    value={results.refined || ''}
                    onChange={(e) => setResults({...results, refined: e.target.value})}
                    style={textareaStyle}
                    placeholder={showKannada ? 'ಸುಧಾರಿತ ಪಠ್ಯ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ...' : 'Enhanced text will appear here...'}
                  />
                </div>
                
                <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                  <button
                    onClick={copyToClipboard}
                    disabled={!results?.refined}
                    style={{
                      ...buttonSecondaryStyle,
                      opacity: !results?.refined ? 0.5 : 1,
                      cursor: !results?.refined ? 'not-allowed' : 'pointer',
                      flex: 1
                    }}
                  >
                    <CopyIcon />
                    {showKannada ? 'ಕಾಪಿ ಮಾಡಿ' : 'Copy Text'}
                  </button>
                  <button
                    onClick={downloadAsText}
                    disabled={!results?.refined}
                    style={{
                      background: theme.accent,
                      color: 'white',
                      border: 'none',
                      borderRadius: '16px',
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: !results?.refined ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: isDarkMode 
                        ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                        : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      flex: 1,
                      opacity: !results?.refined ? 0.5 : 1
                    }}
                  >
                    <DownloadIcon />
                    {showKannada ? 'ಡೌನ್‌ಲೋಡ್' : 'Download'}
                  </button>
                </div>
              </div>
            )}

            {/* Statistics */}
            {results && (
              <div style={cardStyle}>
                <h2 style={{
                  fontSize: '24px',
                  fontWeight: '800',
                  color: theme.heading,
                  marginBottom: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <div style={{
                    padding: '8px',
                    background: theme.accent,
                    borderRadius: '12px',
                    boxShadow: isDarkMode 
                      ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                      : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}>
                    <SparklesIcon />
                  </div>
                  {showKannada ? 'ಅಂಕಿಅಂಶಗಳು' : 'Processing Statistics'}
                </h2>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                  <div style={{
                    textAlign: 'center',
                    padding: '24px',
                    background: isDarkMode ? 'rgba(51, 65, 85, 0.5)' : 'rgba(254, 243, 199, 0.5)',
                    borderRadius: '16px',
                    border: `1px solid ${theme.border}`,
                    boxShadow: isDarkMode 
                      ? '0 4px 6px -1px rgba(0, 0, 0, 0.2)' 
                      : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)'
                    }}>
                      <FileIcon />
                    </div>
                    <p style={{
                      fontSize: '32px',
                      fontWeight: '800',
                      color: theme.heading,
                      margin: 0,
                      marginBottom: '8px'
                    }}>
                      {results.refined ? results.refined.length.toLocaleString() : 0}
                    </p>
                    <p style={{
                      fontSize: '14px',
                      color: theme.mutedText,
                      fontWeight: '600',
                      margin: 0
                    }}>
                      {showKannada ? 'ಅಕ್ಷರಗಳು' : 'Characters'}
                    </p>
                  </div>
                  
                  <div style={{
                    textAlign: 'center',
                    padding: '24px',
                    background: isDarkMode ? 'rgba(16, 185, 129, 0.1)' : 'rgba(167, 243, 208, 0.2)',
                    borderRadius: '16px',
                    border: `1px solid ${isDarkMode ? '#10b981' : '#a7f3d0'}`,
                    boxShadow: isDarkMode 
                      ? '0 4px 6px -1px rgba(0, 0, 0, 0.2)' 
                      : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)'
                    }}>
                      <CheckIcon />
                    </div>
                    <p style={{
                      fontSize: '32px',
                      fontWeight: '800',
                      color: isDarkMode ? '#a7f3d0' : '#059669',
                      margin: 0,
                      marginBottom: '8px'
                    }}>
                      {processingMetadata?.confidence_score ? Math.round(processingMetadata.confidence_score * 100) : 95}%
                    </p>
                    <p style={{
                      fontSize: '14px',
                      color: isDarkMode ? '#6ee7b7' : '#047857',
                      fontWeight: '600',
                      margin: 0
                    }}>
                      {showKannada ? 'ಗುಣಮಟ್ಟ' : 'Quality'}
                    </p>
                  </div>
                </div>
                
                {processingMetadata?.corrections_made && (
                  <div style={{ marginTop: '24px' }}>
                    <h3 style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      color: theme.subtext,
                      marginBottom: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        background: theme.accent,
                        borderRadius: '50%'
                      }}></div>
                      {showKannada ? 'ಮಾಡಿದ ಸುಧಾರಣೆಗಳು:' : 'AI Improvements Made:'}
                    </h3>
                    <div style={{
                      padding: '16px',
                      background: isDarkMode ? 'rgba(51, 65, 85, 0.5)' : 'rgba(254, 243, 199, 0.3)',
                      borderRadius: '12px',
                      border: `1px solid ${theme.border}`,
                      boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                    }}>
                      <ul style={{ 
                        color: theme.mutedText, 
                        margin: 0, 
                        padding: 0, 
                        listStyle: 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                      }}>
                        {processingMetadata.corrections_made.slice(0, 4).map((correction, index) => (
                          <li key={index} style={{ 
                            display: 'flex', 
                            alignItems: 'flex-start', 
                            gap: '12px',
                            fontWeight: '500'
                          }}>
                            <span style={{ color: '#f59e0b', fontSize: '18px', lineHeight: '1' }}>•</span>
                            <span>{correction}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ marginTop: '64px', textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '16px',
            padding: '20px 32px',
            background: theme.cardBg,
            borderRadius: '30px',
            boxShadow: isDarkMode 
              ? '0 10px 15px -3px rgba(0, 0, 0, 0.3)' 
              : '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            border: `1px solid ${theme.border}`,
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              width: '12px',
              height: '12px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '50%',
              boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)'
            }}></div>
            <p style={{
              color: theme.mutedText,
              fontWeight: '600',
              margin: 0
            }}>
              {showKannada 
                ? 'ಕನ್ನಡ ಪಠ್ಯ ಸಂಸ್ಕರಣೆಗಾಗಿ ಆಧುನಿಕ AI ತಂತ್ರಜ್ಞಾನದಿಂದ ನಿರ್ಮಿತ' 
                : 'Powered by cutting-edge AI technology for Kannada text processing'
              }
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <SparklesIcon />
              <BrainIcon />
            </div>
          </div>
          
          <div style={{ marginTop: '24px' }}>
            <p style={{
              fontSize: '12px',
              color: theme.mutedText,
              fontWeight: '600',
              margin: 0
            }}>
              {showKannada ? 'ಸುರಕ್ಷಿತ • ವೇಗ • ನಿಖರ' : 'Secure • Fast • Accurate'}
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        
        body {
          margin: 0;
          padding: 0;
        }
        
        * {
          box-sizing: border-box;
        }
        
        button:hover {
          transform: translateY(-2px);
        }
        
        button:active {
          transform: translateY(0);
        }
        
        textarea:focus {
          transform: scale(1.02);
        }
      `}</style>
    </div>
  );
};

export default KannadaOCRPipeline;