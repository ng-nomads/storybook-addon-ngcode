/**
 * The HTML / TS / SCSS tabs, each with its own copy icon, over Storybook's
 * highlighter. Used by the addon panel (manager) and by the Docs page under
 * each sample. Styled with the Storybook theme, so it reads correctly in both.
 */
import React from 'react';
import { CheckIcon, CopyIcon } from '@storybook/icons';
import { createCopyToClipboardFunction, SyntaxHighlighter } from 'storybook/internal/components';

import { CODE_TABS, type CodeFile, type CodeFiles, type CodeLabels } from '../constants';
import { Bar, Code, CopyButton, Tab, TabGroup } from './code-tabs-styles';

const h = React.createElement;

export interface CodeTabsProps {
  code: CodeFiles;
  /** When true the code starts hidden; a tab opens it and the open tab closes it again. */
  collapsible?: boolean;
  /** Tab labels that replace HTML / TS / SCSS, for example `button.component.html`. */
  labels?: CodeLabels;
}

type TabInfo = (typeof CODE_TABS)[number];

interface TabButtonProps {
  tab: TabInfo;
  label: string;
  open: boolean;
  copied: boolean;
  onSelect: () => void;
  onCopy: () => void;
}

/** One tab: the label button that opens the file and the copy icon beside it. */
function TabButton(props: TabButtonProps): React.ReactElement {
  const copyText = props.copied ? 'Copied' : `Copy ${props.label}`;
  return h(
    TabGroup,
    null,
    h(
      Tab,
      { type: 'button', active: props.open, 'aria-pressed': props.open, onClick: props.onSelect },
      props.label,
    ),
    h(
      CopyButton,
      {
        type: 'button',
        done: props.copied,
        'aria-label': `Copy ${props.label}`,
        title: copyText,
        onClick: props.onCopy,
      },
      h(props.copied ? CheckIcon : CopyIcon, { size: 14 }),
    ),
  );
}

/** The highlighted source of the open file. */
function CodeView(props: { tab: TabInfo; source: string }): React.ReactElement {
  return h(
    Code,
    null,
    h(
      SyntaxHighlighter,
      { language: props.tab.language, format: false, copyable: false, padded: true },
      props.source,
    ),
  );
}

/** The tabs of the files present in `code`, the open one highlighted below. */
export function CodeTabs(props: CodeTabsProps): React.ReactElement {
  const tabs = CODE_TABS.filter((tab) => props.code[tab.file]);
  const [open, setOpen] = React.useState<CodeFile | null>(
    props.collapsible ? null : (tabs[0]?.file ?? null),
  );
  const [copied, setCopied] = React.useState<CodeFile | null>(null);
  const active = tabs.find((tab) => tab.file === open);

  const select = (file: CodeFile): void => {
    setOpen(props.collapsible && file === open ? null : file);
  };

  const copy = (file: CodeFile): void => {
    void createCopyToClipboardFunction()(props.code[file] ?? '').then(() => {
      setCopied(file);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  const buttons = tabs.map((tab) =>
    h(TabButton, {
      key: tab.file,
      tab,
      label: props.labels?.[tab.file] ?? tab.label,
      open: tab.file === open,
      copied: copied === tab.file,
      onSelect: () => select(tab.file),
      onCopy: () => copy(tab.file),
    }),
  );
  return h(
    'div',
    null,
    h(Bar, null, ...buttons),
    active && h(CodeView, { tab: active, source: props.code[active.file] ?? '' }),
  );
}
