import { FormControl } from '@angular/forms';
import { requiredTrimmed } from './required-trimmed';

describe('requiredTrimmed', () => {
  const run = (value: unknown) => requiredTrimmed(new FormControl(value));

  it('should reject the empty string with the required key', () => {
    expect(run('')).toEqual({ required: true });
  });

  it('should reject only spaces', () => {
    expect(run('   ')).toEqual({ required: true });
  });

  it('should reject a non-breaking space', () => {
    expect(run(' ')).toEqual({ required: true });
  });

  it('should reject null', () => {
    expect(run(null)).toEqual({ required: true });
  });

  it('should accept a valid value', () => {
    expect(run(' Ana ')).toBeNull();
  });
});
