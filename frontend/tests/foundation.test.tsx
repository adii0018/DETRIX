import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '../src/components/ui/Button';
import { Badge } from '../src/components/ui/Badge';
import { SkipLink } from '../src/components/ui/SkipLink';
import { SpotlightCard } from '../src/components/ui/SpotlightCard';

describe('UI Base Components', () => {
  it('renders Button with variants and accessible focus styles', () => {
    render(<Button variant="primary">Launch Investigation</Button>);
    const btn = screen.getByRole('button', { name: /launch investigation/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveClass('bg-neon-cyan');
  });

  it('renders Badge with entity-specific tokens', () => {
    render(<Badge variant="entity" entityType="account">ACC_9001</Badge>);
    const badge = screen.getByText('ACC_9001');
    expect(badge).toBeInTheDocument();
  });

  it('renders SkipLink pointing to main-content', () => {
    render(<SkipLink />);
    const link = screen.getByRole('link', { name: /skip to main content/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '#main-content');
  });

  it('renders SpotlightCard with isolated container', () => {
    render(
      <SpotlightCard data-testid="spotlight-card">
        <h3>Card Content</h3>
      </SpotlightCard>
    );
    const card = screen.getByTestId('spotlight-card');
    expect(card).toBeInTheDocument();
    expect(screen.getByText('Card Content')).toBeInTheDocument();
  });
});
