const DestinationSelector = ({ 
  isOpen, 
  onClose, 
  destinations, 
  onSelect 
}) => {
  if (!isOpen) return null;

  return (
    <div className="destination-modal">
      <div className="modal-content">
        <h3>Select Destination</h3>
        <div className="destination-list">
          {destinations.map(dest => (
            <div 
              key={dest.id} 
              className="destination-item"
              onClick={() => onSelect(dest.id)}
            >
              {dest.name} ({dest.id.startsWith('page_') ? 'Facebook' : 'Instagram'})
            </div>
          ))}
        </div>
        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
};