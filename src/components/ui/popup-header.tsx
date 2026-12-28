import {ArrowButton} from './arrow-button';
import {Button} from './button';

interface Props {
  title: string;
  titleId?: string;
  closeLabel: string;
  onClose: () => void;
  navigation?: {backLabel: string; onBack?: () => void};
}

/** Shared close button and optional back/title group retain the common optical alignment. */
export function PopupHeader({title, titleId, closeLabel, onClose, navigation}: Props) {
  const heading = <h2 id={titleId}>{title}</h2>;
  return <header className="sheet-header">
    {navigation ? <div className="settings-heading">
      {navigation.onBack && <ArrowButton direction="previous" label={navigation.backLabel} onClick={navigation.onBack}/>}
      {heading}
    </div> : heading}
    <Button variant="icon" aria-label={closeLabel} onClick={onClose}>×</Button>
  </header>;
}
