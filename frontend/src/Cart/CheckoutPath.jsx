import '../CartStyles/CheckoutPath.css';
import { AccountBalance, LibraryAddCheck, LocalShipping } from '@mui/icons-material';

function CheckoutPath({ activePath }) {
  const path = [
    {
      label: 'Shipping Details',
      icon: <LocalShipping />,
    },
    {
      label: 'Confirm Order',
      icon: <LibraryAddCheck />,
    },
    {
      label: 'Payment',
      icon: <AccountBalance />,
    },
  ];

  return (
    <div className="checkoutPath">
      {path.map((item, index) => {
        const isActive = activePath === index;
        const isCompleted = activePath >= index;

           return (
      <div
        key={index}
        className={`checkoutPath-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
      >
        <p className="checkoutPath-icon">{item.icon}</p>
        <p className="checkoutPath-label">{item.label}</p>
      </div>
    );
  })}
</div>

  );
}

export default CheckoutPath;