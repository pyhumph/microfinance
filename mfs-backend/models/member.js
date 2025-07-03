export default (sequelize, DataTypes) => {
    const Member = sequelize.define('Member', {
      member_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      gender: {
        type: DataTypes.STRING,
        allowNull: false
      },
      dob: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: false
      },
      address: {
        type: DataTypes.STRING,
        allowNull: false
      },
      status: {
        type: DataTypes.STRING,
        defaultValue: 'active'
      }
    }, {
      hooks: {
        beforeValidate: async (member) => {
          if (!member.member_id) {
            const lastMember = await Member.findOne({
              order: [['createdAt', 'DESC']],
            });
            
            let nextNumber = 1;
            if (lastMember?.member_id) {
              const lastNumber = parseInt(lastMember.member_id.replace('MID', ''));
              if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1;
              }
            }
            
            member.member_id = `MID${nextNumber.toString().padStart(3, '0')}`;
          }
        }
      }
    });
  
    Member.associate = (models) => {
      Member.belongsTo(models.Group, {
        foreignKey: 'groupId',
        as: 'group'
      });
    };
  
    return Member;
  };