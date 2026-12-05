import React from 'react';

/**
 * `format()` for a message whose placeholders are elements, such as links: "You agree to the
 * {terms} and the {privacy}." Translators keep control of the word order around them.
 */
export function formatNodes(
  template: string,
  values: Record<string, React.ReactNode>
): React.ReactNode[] {
  return template.split(/(\{\w+\})/g).map((part, index) => {
    const match = /^\{(\w+)\}$/.exec(part);
    if (match && match[1] in values) {
      return <React.Fragment key={index}>{values[match[1]]}</React.Fragment>;
    }
    return part;
  });
}
