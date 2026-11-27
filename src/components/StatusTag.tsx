import type { ReactNode } from 'react';
import { Tag } from 'antd';
import { useTranslation } from 'react-i18next';
import { statusColors, type StatusKey } from '../theme/tokens';

export interface StatusTagProps {
  status: StatusKey;
  /** 覆盖默认文案；不传则取 common:status.<status> */
  label?: ReactNode;
  bordered?: boolean;
}

/** 四态语义标签：normal / warning / danger / disabled */
export function StatusTag({ status, label, bordered = true }: StatusTagProps) {
  const { t } = useTranslation('common');
  const palette = statusColors[status];
  return (
    <Tag
      bordered={bordered}
      data-status={status}
      style={{
        backgroundColor: palette.bg,
        color: palette.fg,
        borderColor: 'transparent',
        fontWeight: 500,
      }}
    >
      {label ?? t(`status.${status}`)}
    </Tag>
  );
}

export default StatusTag;
