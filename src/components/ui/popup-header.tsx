import {ArrowButton} from './arrow-button';
import {Button} from './button';

interface Props {
  title: string;
  titleId?: string;
  closeLabel: string;
  onClose: () => void;
  navigation?: {backLabel: string; onBack?: () => void};
}

export function PopupHeader({title, titleId, closeLabel, onClose, navigation}: Props) {
  const heading = <h2 id={titleId} className="m-0 text-[length:var(--font-size-14)] leading-[1.5] font-medium text-menu-muted [overflow-wrap:anywhere] in-[.settings-popover]:text-[length:var(--menu-font-size)]">{title}</h2>;
  return <header className="flex min-h-(--control-size) shrink-0 items-center justify-between gap-4 in-[.settings-popover]:gap-2">
    {navigation ? <div className={`flex min-w-0 items-center gap-0 pl-3 ${navigation.onBack ? 'translate-x-(--offset-back-navigation) [&>h2]:-ml-3 [&>h2]:pointer-events-none' : ''}`}>
      {navigation.onBack && <ArrowButton direction="previous" label={navigation.backLabel} onClick={navigation.onBack}/>}
      {heading}
    </div> : heading}
    <Button variant="icon" aria-label={closeLabel} onClick={onClose}>×</Button>
  </header>;
}
