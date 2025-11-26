import type { Meta, StoryObj } from '@storybook/angular';
import { Button, ButtonVariants, ButtonSizes } from './button';
import { expect } from 'storybook/test';

const meta: Meta<Button> = {
  component: Button,
  title: 'Button',
  render: (args) => ({
    props: args,
    template: `<appui-button [variant]="variant" [size]="size" [outline]="outline" [disabled]="disabled">{{ label }}</appui-button>`,
  }),
};
export default meta;

interface ButtonStoryArgs extends Button {
  label: string;
}

type Story = StoryObj<ButtonStoryArgs>;

export const Primary: Story = {
  argTypes: {
    variant: {
      control: 'select',
      options: [...ButtonVariants]
    },
    size: {
      control: 'select',
      options: [...ButtonSizes]
    }
  },
  args: {
    variant: 'primary',
    size: 'md',
    outline: false,
    disabled: false,
    label: 'Button',
  },
};

export const Heading: Story = {
  args: {
    variant: 'primary',
    size: 'md',
    outline: false,
    disabled: false,
    label: 'Heading Button',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/heading button/gi)).toBeTruthy();
  },
};
