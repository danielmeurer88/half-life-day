import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  buildMilestoneSet,
  parseDateInput,
  todayDayNumber,
  type MilestoneSet,
} from './life-milestones';

type CalculatorState =
  | { kind: 'empty' }
  | { kind: 'partial' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; result: MilestoneSet };

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly firstBirthday = signal('');
  protected readonly secondBirthday = signal('');

  private readonly state = computed<CalculatorState>(() => {
    const first = parseDateInput(this.firstBirthday());
    const second = parseDateInput(this.secondBirthday());
    const hasFirst = this.firstBirthday().length > 0;
    const hasSecond = this.secondBirthday().length > 0;

    if (!hasFirst && !hasSecond) {
      return { kind: 'empty' };
    }

    if (!hasFirst || !hasSecond) {
      return { kind: 'partial' };
    }

    if (first === null || second === null) {
      return {
        kind: 'error',
        message: 'Please enter two valid calendar dates.',
      };
    }

    const today = todayDayNumber();

    if (first > today || second > today) {
      return {
        kind: 'error',
        message: 'Dates cannot be in the future.',
      };
    }

    if (first === second) {
      return {
        kind: 'error',
        message:
          'Both dates are the same. Add two different dates so we can find the birthday and day one.',
      };
    }

    return {
      kind: 'ready',
      result: buildMilestoneSet(first, second, today),
    };
  });

  protected readonly result = computed(() => {
    const state = this.state();
    return state.kind === 'ready' ? state.result : null;
  });

  protected readonly error = computed(() => {
    const state = this.state();
    return state.kind === 'error' ? state.message : null;
  });

  protected readonly emptyTitle = computed(() => {
    const state = this.state();

    if (state.kind === 'partial') {
      return 'One more date to go.';
    }

    if (state.kind === 'error') {
      return 'Fix the dates above to see the milestones.';
    }

    return 'Two dates. Three dates worth remembering.';
  });

  protected readonly emptySubtitle = computed(() => {
    const state = this.state();

    if (state.kind === 'error') {
      return 'Check the dates above and try again.';
    }

    if (state.kind === 'partial') {
      return 'Add day one — a child’s birthday, a wedding day, the start of anything — to see the dates.';
    }

    return 'Enter the birthday and day one above, and the dates will appear here.';
  });

  protected onFirstBirthdayInput(event: Event): void {
    this.firstBirthday.set((event.target as HTMLInputElement).value);
  }

  protected onSecondBirthdayInput(event: Event): void {
    this.secondBirthday.set((event.target as HTMLInputElement).value);
  }

  protected useExample(): void {
    this.firstBirthday.set('1989-06-14');
    this.secondBirthday.set('2016-02-03');
  }

  protected clear(): void {
    this.firstBirthday.set('');
    this.secondBirthday.set('');
  }
}
