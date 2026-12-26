/** The styled parts of the tabs, built on the Storybook theme so they fit light and dark. */
import { styled } from 'storybook/theming/emotion';

export const Bar = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  padding: '0 8px',
  borderBottom: `1px solid ${theme.appBorderColor}`,
  background: theme.background.app,
}));

export const TabGroup = styled.div({
  display: 'flex',
  alignItems: 'center',
});

export const Tab = styled.button<{ active: boolean }>(({ theme, active }) => ({
  font: 'inherit',
  fontSize: theme.typography.size.s2,
  fontWeight: active ? theme.typography.weight.bold : theme.typography.weight.regular,
  lineHeight: '20px',
  color: active ? theme.color.secondary : theme.color.defaultText,
  background: 'transparent',
  border: 0,
  borderBottom: `3px solid ${active ? theme.color.secondary : 'transparent'}`,
  padding: '10px 4px 7px 10px',
  cursor: 'pointer',
}));

export const CopyButton = styled.button<{ done: boolean }>(({ theme, done }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  padding: 4,
  marginRight: 6,
  border: 0,
  borderRadius: 4,
  background: 'transparent',
  color: done ? theme.color.positive : theme.color.mediumdark,
  cursor: 'pointer',
  '&:hover': { color: theme.color.secondary, background: theme.background.hoverable },
}));

export const Code = styled.div(({ theme }) => ({
  background: theme.background.content,
  '& pre': { margin: 0 },
}));
