import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

const Backpack = ({ items }) => (
  <>
    <Typography component="h1" variant="h5" sx={{ pt: 2, pb: 1, px: 2, fontWeight: 700 }}>
      Sac à dos
    </Typography>
    <List sx={{ pb: 2 }}>
      {items.map(({ type, name, quantity }) => (
        <ListItem key={type} divider secondaryAction={<Chip label={`× ${quantity}`} color={quantity > 0 ? "primary" : "default"} />}>
          <ListItemAvatar>
            <Avatar src={`/img/${type}.svg`} alt="" sx={{ bgcolor: "transparent" }} />
          </ListItemAvatar>
          <ListItemText primary={name} sx={quantity > 0 ? {} : { opacity: 0.5 }} />
        </ListItem>
      ))}
    </List>
  </>
);

export default Backpack;
