import React from 'react';
import { ArrowLeft, Check, Play, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppLogo } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';

export default function SubscriptionPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  return (
    <div className="app-page premium-bg">
      <div
        style={{
          width: '100%',
          maxWidth: 540,
          margin: '0 auto',
          padding: 24,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div>
          <button
            type="button"
            className="icon-btn"
            style={{ color: '#ffffff' }}
            onClick={() => navigate(-1)}
            aria-label="Back"
          >
            <ArrowLeft size={22} />
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#ffffff' }}>
            LocalSpike Premium
          </h1>
          <div
            style={{
              marginTop: 8,
              color: '#FFD700',
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: '0.2em',
            }}
          >
            PREMIUM
          </div>
          <p
            style={{
              margin: '16px auto 0',
              maxWidth: 360,
              color: '#B0B0B0',
              fontSize: 16,
              lineHeight: 1.45,
            }}
          >
            Unlock unlimited potential with premium features designed for your success
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 32 }}>
          <div
            style={{
              backgroundColor: '#1D2136',
              borderRadius: 20,
              border: '1px solid #30354F',
              padding: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <AppLogo size={36} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#ffffff' }}>
                Ad-Free Experience
              </div>
              <div style={{ fontSize: 14, color: '#B0B0B0', marginTop: 2 }}>
                Pure learning, no interruptions
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: '#4CAF50',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Check size={16} color="#ffffff" strokeWidth={3} />
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#1D2136',
              borderRadius: 20,
              border: '1px solid #30354F',
              padding: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <Trophy size={32} color="#00BCD4" />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#ffffff' }}>
                Exclusive Tools
              </div>
              <div style={{ fontSize: 14, color: '#B0B0B0', marginTop: 2 }}>
                Advanced analytics, insights
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: '#4CAF50',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Check size={16} color="#ffffff" strokeWidth={3} />
            </div>
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 28 }} />

        <div
          style={{
            backgroundColor: '#6750A4',
            borderRadius: 24,
            padding: 24,
            textAlign: 'center',
            marginBottom: 24,
          }}
        >
          <div style={{ fontSize: 40, fontWeight: 800, color: '#ffffff', lineHeight: 1.1 }}>
            ₹100
          </div>
          <div style={{ fontSize: 18, color: '#ffffff', marginTop: 4 }}>/ Month</div>
          <div style={{ fontSize: 14, color: '#D0D0D0', marginTop: 8 }}>Cancel anytime</div>
        </div>

        <button
          type="button"
          className="btn btn-full"
          style={{
            height: 60,
            backgroundColor: '#ffffff',
            color: '#000000',
            fontSize: 18,
            fontWeight: 700,
            borderRadius: 32,
          }}
          onClick={() => showToast('Subscription process initiated', 'success')}
        >
          <span>Start Premium</span>
          <Play size={18} fill="#000000" />
        </button>

        <div
          style={{
            textAlign: 'center',
            marginTop: 16,
            color: '#B0B0B0',
            fontSize: 12,
          }}
        >
          By continuing, you agree to our Terms &amp; Privacy Policy
        </div>
      </div>
    </div>
  );
}
