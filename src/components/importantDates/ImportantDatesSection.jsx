import Icon from '../common/Icon';
import EmptyState from '../common/EmptyState';
import ImportantDateItem from './ImportantDateItem';
import './ImportantDatesSection.css';

function ImportantDatesSection({ dates, onToggle, onDelete, onEdit, onAddClick }) {
  return (
    <div className="dates-section">
      <div className="dates-header">
        <h2>Important Dates</h2>
        <button className="add-date-btn" onClick={onAddClick}><Icon name="plus" size={16} /> Add Date</button>
      </div>

      {dates.length === 0 ? (
        <EmptyState
          variant="dates"
          title="No exam or milestone dates"
          description="Track mid-sems, practical vivas, and project demos so they appear on your 7-day radar and calendar."
        />
      ) : (
        dates.map((date) => (
          <ImportantDateItem
            key={date.id}
            date={date}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))
      )}
    </div>
  );
}

export default ImportantDatesSection;
