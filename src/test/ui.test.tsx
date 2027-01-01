import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ALL_AREAS, AREA_INDEX } from '../data';
import { progressStore } from '../lib/progress';
import { GenesPage } from '../pages/GenesPage';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({ needRefresh: [false, () => {}], offlineReady: [false, () => {}], updateServiceWorker: () => {} }),
}));

const open = (hash: string) => {
  window.location.hash = hash;
  return render(<App />);
};

beforeEach(() => {
  progressStore.reset();
  window.scrollTo = vi.fn() as never;
  Element.prototype.scrollIntoView = vi.fn();
});

describe('app', () => {
  it('ticks an entry and counts it', async () => {
    open('#/area/dauna-mine');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Melted Blade' }));
    expect(progressStore.isDone('p1.dauna-mine.melted-blade')).toBe(true);
    expect(screen.getByText('Before you leave: ready to go')).toBeInTheDocument();
  });

  it('opens every area page', () => {
    progressStore.updateSettings({ spoilers: 'all' });
    for (const a of ALL_AREAS) {
      const { unmount } = open(`#/area/${a.id}`);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(a.location);
      unmount();
    }
  });

  it('hides a far-off area until asked', async () => {
    open('#/area/manor-roof');
    expect(screen.queryByText(/Amalgam/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show anyway' }));
    expect(screen.getAllByText(/Amalgam/).length).toBeGreaterThan(0);
  });

  it('keeps the chapter ending behind a spoiler button', async () => {
    progressStore.visitArea('manor-roof', ALL_AREAS.length - 1);
    open('#/area/manor-roof?entry=p1.manor-roof.before-going-home');
    expect(screen.queryByText(/cannot win the fight/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show spoiler' }));
    expect(screen.getByText(/cannot win the fight/)).toBeInTheDocument();
  });

  it('tracks a master from first level to learned skill', async () => {
    progressStore.visitArea('yraall-spring', 7);
    open('#/party');
    await userEvent.selectOptions(screen.getByLabelText("Ryu's master"), 'mygas');
    await userEvent.click(screen.getByRole('button', { name: 'Ryu level up' }));
    expect(screen.getByText('Go back to Mygas!')).toBeInTheDocument();

    // Leaving now would waste the level, so it asks first.
    await userEvent.selectOptions(screen.getByLabelText("Ryu's master"), '');
    expect(within(screen.getByRole('alert')).getByText(/Collect Frost first/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Stay' }));

    await userEvent.click(screen.getByRole('button', { name: 'Learned' }));
    expect(progressStore.getState().learned).toEqual({ 'mygas.frost': 'ryu' });
    expect(screen.queryByText('Go back to Mygas!')).not.toBeInTheDocument();
  });

  it('keeps later history behind a spoiler button', async () => {
    open('#/area/dauna-mine');
    expect(screen.getByText(/the remains of living things/)).toBeInTheDocument();
    expect(screen.queryByText(/Myria/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Deeper history/ }));
    expect(screen.getByText(/The goddess Myria/)).toBeInTheDocument();
  });

  it('never gives the story away in lore shown by default', () => {
    for (const a of ALL_AREAS) expect(a.lore.join(' '), a.id).not.toMatch(/Myria|Guardian|weretiger/);
    // The brothers only step into the open once the tree house has burned.
    for (const a of ALL_AREAS.slice(0, AREA_INDEX.get('bunyans-house'))) expect(a.lore.join(' '), a.id).not.toMatch(/Balio|Sunder/);
  });

  it('lists skills by region and keeps later ones out of sight', async () => {
    progressStore.visitArea('mcneil', 2);
    open('#/skills');
    const yraall = within(screen.getByRole('region', { name: 'Yraall Region' }));
    // Mt. Glaus and the manor aren't revealed yet, so neither are their places or skills.
    expect(yraall.getByText('Mage Goo: Cedar Woods, Yraall Road')).toBeInTheDocument();
    expect(yraall.queryByText('Snap')).not.toBeInTheDocument();
    expect(screen.getByText(/7 more skills are waiting/)).toBeInTheDocument();
    await userEvent.click(yraall.getByRole('checkbox', { name: 'Burn' }));
    expect(progressStore.isDone('p1.mcneil.burn')).toBe(true);
  });

  it('points from an area to its skills without listing them as area entries', () => {
    progressStore.setDone('p1.mcneil.burn', true);
    progressStore.visitArea('yraall-road', 3);
    open('#/area/yraall-road');
    const here = within(screen.getByRole('region', { name: 'Skills to learn here' }));
    expect(here.getByText('1/4')).toBeInTheDocument();
    expect(here.getByRole('link', { name: /Burn.*learned/ })).toHaveAttribute('href', '#/skills?entry=p1.mcneil.burn');
    expect(screen.queryByRole('checkbox', { name: 'Burn' })).not.toBeInTheDocument();
  });

  it('shows the plan for the chosen build, with later masters behind a spoiler', async () => {
    progressStore.visitArea('yraall-spring', 7);
    open('#/party');
    const ryu = within(screen.getByRole('region', { name: "Ryu's build" }));
    expect(ryu.getByText('Level up')).toBeInTheDocument();
    await userEvent.click(ryu.getByRole('button', { name: 'Fighter' }));
    expect(ryu.getByText('Stay low level')).toBeInTheDocument();
    expect(ryu.getByText(/Skip Mygas/)).toBeInTheDocument();
    expect(ryu.queryByText(/Bunyan/)).not.toBeInTheDocument();
    await userEvent.click(ryu.getByRole('button', { name: /Plan ahead/ }));
    expect(ryu.getByText(/Bunyan/)).toBeInTheDocument();
  });

  it('pictures each character who has joined', () => {
    progressStore.visitArea('mcneil', 2);
    open('#/party');
    expect(screen.getByRole('heading', { name: 'Teepo' })).toBeInTheDocument();
    expect(screen.getAllByRole('img').map((i) => i.getAttribute('alt'))).toEqual(['Ryu as a child', 'Rei, with yellow hair and pointed ears', 'Teepo, a small boy with purple hair']);
  });

  it('keeps dragon genes out of sight before the first one', () => {
    progressStore.updateSettings({ spoilers: 'all' });
    for (const hash of ['#/', '#/genes', '#/progress', '#/search', '#/area/manor-roof']) {
      const { unmount } = open(hash);
      expect(screen.queryByText(/dragon genes/i), hash).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Genes' })).not.toBeInTheDocument();
      unmount();
    }
  });

  it('opens the genes with the first one and keeps both ticks in step', async () => {
    progressStore.visitArea('wyndia-dungeon', AREA_INDEX.get('wyndia-dungeon')!);
    const { unmount } = open('#/area/wyndia-dungeon');
    expect(screen.getByRole('link', { name: 'Genes' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Flame gene' }));
    expect(screen.getByRole('link', { name: /1 of 18 genes found/ })).toBeInTheDocument();
    unmount();

    open('#/genes');
    // Only the gene you've reached is named.
    expect(screen.getByRole('checkbox', { name: 'Flame gene collected' })).toBeChecked();
    expect(screen.queryByText('Defender')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Flame gene collected' }));
    expect(progressStore.isDone('p1.wyndia-dungeon.flame-gene')).toBe(false);
  });

  it('swaps the party over after the tree house and recommends new masters', async () => {
    progressStore.visitArea('wyndia', AREA_INDEX.get('wyndia')!);
    open('#/party');
    expect(screen.getByLabelText('Nina level')).toHaveTextContent('5');
    expect(screen.queryByRole('heading', { name: 'Teepo' })).not.toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: "Nina's build" })).getByText('Recommended for now: Durandal.')).toBeInTheDocument();
    const ryu = within(screen.getByRole('region', { name: "Ryu's build" }));
    expect(ryu.getByText('Recommended for now: Mygas.')).toBeInTheDocument();
    await userEvent.click(ryu.getByRole('button', { name: 'Fighter' }));
    expect(ryu.getByText('Recommended for now: Bunyan.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show them' }));
    expect(screen.getByRole('heading', { name: 'Teepo' })).toBeInTheDocument();
  });

  it('changes the look with the region, and back again', () => {
    const look = () => document.documentElement.dataset.look;
    progressStore.updateSettings({ spoilers: 'all' });
    for (const [hash, expected] of [
      ['#/area/manor-roof', undefined],
      ['#/area/wyndia', 'wyndia'],
      ['#/skills', 'wyndia'], // pages without a place keep the last one
      ['#/area/foot-of-boumore', 'wyndia-east'],
      ['#/area/mcneil', undefined],
    ] as const) {
      const { unmount } = open(hash);
      expect(look(), hash).toBe(expected);
      unmount();
    }
  });

  it('folds the steps away until asked, and remembers', async () => {
    const { unmount } = open('#/area/dauna-mine');
    expect(screen.queryByText(/Use Whelp Breath/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /What to do/ }));
    expect(screen.getByText(/Use Whelp Breath/)).toBeInTheDocument();
    unmount();
    open('#/area/dauna-mine');
    expect(screen.getByText(/Use Whelp Breath/)).toBeInTheDocument();
  });

  it('works out a splice once the genes are shown', async () => {
    render(<GenesPage />);
    expect(screen.queryByText('Splice lab')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Show the first 8 genes/ }));
    await userEvent.click(screen.getByRole('button', { name: /^Trygon/ }));
    expect(screen.getByRole('heading', { name: 'Trygon' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Flame gene collected' }));
    expect(screen.getByText('Still to find: Frost, Thunder.')).toBeInTheDocument();
  });
});
