import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface AnchorRedirectProps {
  targetAnchor: string;
}

export const AnchorRedirect: React.FC<AnchorRedirectProps> = ({ targetAnchor }) => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate(`/#${targetAnchor}`, { replace: true });
  }, [navigate, targetAnchor]);

  return null;
};
