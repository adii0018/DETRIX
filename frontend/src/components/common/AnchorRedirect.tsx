import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLenis } from '@/lib/lenis';

interface AnchorRedirectProps {
  targetAnchor: string;
}

export const AnchorRedirect: React.FC<AnchorRedirectProps> = ({ targetAnchor }) => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/', { replace: true });
    // After navigation, smooth scroll to anchor
    setTimeout(() => {
      const lenis = getLenis();
      const el = document.getElementById(targetAnchor);
      if (el) {
        if (lenis) {
          lenis.scrollTo(el, { offset: -80 });
        } else {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 100);
  }, [navigate, targetAnchor]);

  return null;
};
